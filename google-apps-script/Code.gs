// ============================================================
// GREEN HOME INDIA - Google Apps Script Backend
// Deploy as Web App: Execute as "Me", Access "Anyone"
// ============================================================

// ---- CONFIGURATION ----
const CONFIG = {
  PRODUCTS_SHEET: "Products",
  ORDERS_SHEET: "Orders",
  
  // Twilio credentials - replace with your actual values
  TWILIO_ACCOUNT_SID: "YOUR_TWILIO_ACCOUNT_SID",
  TWILIO_AUTH_TOKEN: "YOUR_TWILIO_AUTH_TOKEN",
  TWILIO_WHATSAPP_FROM: "whatsapp:+14155238886", // Twilio sandbox number
  OWNER_WHATSAPP: "whatsapp:+91XXXXXXXXXX",      // Owner's WhatsApp number with country code
};

// ContentService does not support custom response headers. Requests from the
// storefront are deliberately kept "simple" (no custom request headers).
function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

// ---- MAIN ENTRY POINTS ----
function doGet(e) {
  try {
    const action = e.parameter.action || "products";
    
    if (action === "products") {
      return jsonResponse(getProducts());
    }
    
    if (action === "product") {
      const id = e.parameter.id;
      return jsonResponse(getProductById(id));
    }
    
    return jsonResponse({ success: false, error: "Unknown action" });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  }
}

function doPost(e) {
  try {
    // Handle preflight
    if (!e.postData) {
      return jsonResponse({ success: true });
    }
    
    const body = JSON.parse(e.postData.contents);
    const action = body.action || "order";
    
    if (action === "order") {
      const result = placeOrder(body);
      return jsonResponse(result);
    }
    
    return jsonResponse({ success: false, error: "Unknown action" });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  }
}


function normalizeProductStatus(stock, status) {
  const stockNumber = Number(stock);
  const safeStock = Number.isNaN(stockNumber) ? 0 : stockNumber;
  const normalizedStatus = String(status || "").trim().toLowerCase();

  if (safeStock <= 0) {
    return { stock: 0, status: "Inactive" };
  }

  if (!normalizedStatus || normalizedStatus === "inactive" || normalizedStatus === "out of stock") {
    return { stock: safeStock, status: "Active" };
  }

  return { stock: safeStock, status: status };
}

function buildProductFromRow(headers, row) {
  const product = {};

  headers.forEach((header, idx) => {
    product[header.toLowerCase().replace(/ /g, "_")] = row[idx];
  });

  const normalized = normalizeProductStatus(product.stock, product.status);
  product.stock = normalized.stock;
  product.status = normalized.status;

  return product;
}

function syncProductStatusIfNeeded(sheet, rowIndex, headers, product) {
  const stockCol = headers.indexOf("Stock");
  const statusCol = headers.indexOf("Status");

  if (stockCol !== -1 && Number(product.stock) !== Number(sheet.getRange(rowIndex, stockCol + 1).getValue())) {
    sheet.getRange(rowIndex, stockCol + 1).setValue(product.stock);
  }

  if (statusCol !== -1 && String(product.status) !== String(sheet.getRange(rowIndex, statusCol + 1).getValue())) {
    sheet.getRange(rowIndex, statusCol + 1).setValue(product.status);
  }
}

// ---- GET ALL PRODUCTS ----
function getProducts() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName(CONFIG.PRODUCTS_SHEET);
  
  if (!sheet) throw new Error("Products sheet not found");
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const products = [];
  
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row[0]) continue; // skip empty rows

    const product = buildProductFromRow(headers, row);
    syncProductStatusIfNeeded(sheet, i + 1, headers, product);
    products.push(product);
  }
  
  return { success: true, products };
}

// ---- GET PRODUCT BY ID ----
function getProductById(id) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName(CONFIG.PRODUCTS_SHEET);
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) {
      const product = buildProductFromRow(headers, data[i]);
      syncProductStatusIfNeeded(sheet, i + 1, headers, product);
      return { success: true, product };
    }
  }
  
  return { success: false, error: "Product not found" };
}

// ---- PLACE ORDER ----
function placeOrder(body) {
  const { customer, items } = body;
  
  // Validate required fields
  if (!customer || !customer.name || !customer.phone || !customer.address) {
    return { success: false, error: "Missing customer details" };
  }
  if (!items || items.length === 0) {
    return { success: false, error: "Cart is empty" };
  }
  
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    // Generate the order from server-side product data. Never trust prices or
    // totals supplied by the browser.
    const orderId = "GHI-" + new Date().getTime();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const productsSheet = ss.getSheetByName(CONFIG.PRODUCTS_SHEET);
    const ordersSheet = ss.getSheetByName(CONFIG.ORDERS_SHEET);

    if (!productsSheet || !ordersSheet) {
      throw new Error("Products or Orders sheet not found");
    }
  // ---- Update stock for each item ----
    const productData = productsSheet.getDataRange().getValues();
    const headers = productData[0];
    const idCol = headers.indexOf("ID");
    const stockCol = headers.indexOf("Stock");
    const statusCol = headers.indexOf("Status");
    const priceCol = headers.indexOf("Price");

    if (idCol === -1 || stockCol === -1 || priceCol === -1) {
      throw new Error("Products sheet is missing ID, Stock, or Price columns");
    }

    const stockErrors = [];
    const verifiedItems = [];

    for (const item of items) {
      let found = false;
      const qty = Number(item.qty);
      if (!Number.isInteger(qty) || qty <= 0) {
        stockErrors.push("Invalid item quantity");
        continue;
      }
      for (let r = 1; r < productData.length; r++) {
        if (String(productData[r][idCol]) === String(item.id)) {
          found = true;
          const currentStock = Number(productData[r][stockCol]);
          if (currentStock < qty) {
            stockErrors.push(`${productData[r][1]}: only ${currentStock} in stock`);
          } else {
            verifiedItems.push({
              id: item.id,
              name: String(productData[r][1]),
              qty: qty,
              price: Number(productData[r][priceCol]),
              row: r,
            });
          }
          break;
        }
      }
      if (!found) {
        stockErrors.push(`Product ${item.id} not found`);
      }
    }

    if (stockErrors.length > 0) {
      return { success: false, error: stockErrors.join("; ") };
    }
  // Deduct stock
    for (const item of verifiedItems) {
        const currentStock = Number(productData[item.row][stockCol]);
        const newStock = currentStock - item.qty;
        // Row index is r+1 (1-based), col is stockCol+1 (1-based)
        productsSheet.getRange(item.row + 1, stockCol + 1).setValue(newStock);

        if (statusCol !== -1) {
          const normalized = normalizeProductStatus(newStock, productData[item.row][statusCol]);
          productsSheet.getRange(item.row + 1, statusCol + 1).setValue(normalized.status);
        }
    }
  
  // ---- Save order to Orders sheet ----
    const subtotal = verifiedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const delivery = Math.max(0, Number(body.delivery) || 0);
    const total = subtotal + delivery;
    const timestamp = new Date();
    const itemsText = verifiedItems
    .map(i => `${i.name} x${i.qty} @₹${i.price}`)
    .join(" | ");
  
    ordersSheet.appendRow([
    orderId,
    timestamp,
    customer.name,
    customer.phone,
    customer.address,
    itemsText,
    subtotal,
    delivery,
    total,
    "Pending"
    ]);
  
  // ---- Send WhatsApp notification ----
    try {
      sendWhatsAppNotification(orderId, customer, verifiedItems, total);
    } catch (err) {
    // Don't fail the order if WhatsApp fails
      Logger.log("WhatsApp error: " + err.message);
    }

    return { success: true, orderId, message: "Order placed successfully!" };
  } finally {
    lock.releaseLock();
  }
}

// ---- TWILIO WHATSAPP NOTIFICATION ----
function sendWhatsAppNotification(orderId, customer, items, total) {
  const itemsList = items
    .map(i => `• ${i.name} x${i.qty} = ₹${i.price * i.qty}`)
    .join("\n");
  
  const message =
    `🛍️ *NEW ORDER - GREEN HOME INDIA*\n\n` +
    `*Order ID:* ${orderId}\n` +
    `*Name:* ${customer.name}\n` +
    `*Phone:* ${customer.phone}\n` +
    `*Address:* ${customer.address}\n\n` +
    `*Items:*\n${itemsList}\n\n` +
    `*Total:* ₹${total}\n\n` +
    `_Please process this order._`;
  
  const url = `https://api.twilio.com/2010-04-01/Accounts/${CONFIG.TWILIO_ACCOUNT_SID}/Messages.json`;
  
  const payload = {
    From: CONFIG.TWILIO_WHATSAPP_FROM,
    To: CONFIG.OWNER_WHATSAPP,
    Body: message,
  };
  
  const options = {
    method: "post",
    payload: payload,
    headers: {
      Authorization:
        "Basic " +
        Utilities.base64Encode(
          CONFIG.TWILIO_ACCOUNT_SID + ":" + CONFIG.TWILIO_AUTH_TOKEN
        ),
    },
    muteHttpExceptions: true,
  };
  
  const response = UrlFetchApp.fetch(url, options);
  const responseCode = response.getResponseCode();
  
  if (responseCode !== 201) {
    throw new Error(
      "Twilio error " + responseCode + ": " + response.getContentText()
    );
  }
  
  Logger.log("WhatsApp sent: " + response.getContentText());
}

// ---- SETUP FUNCTION (run once to initialize sheets) ----
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // ---- Products Sheet ----
  let productsSheet = ss.getSheetByName(CONFIG.PRODUCTS_SHEET);
  if (!productsSheet) {
    productsSheet = ss.insertSheet(CONFIG.PRODUCTS_SHEET);
  }
  
  // Set headers
  const productHeaders = [
    "ID", "Name", "Category", "Price", "MRP",
    "Image", "Description", "Stock", "Brand", "Status"
  ];
  productsSheet.getRange(1, 1, 1, productHeaders.length).setValues([productHeaders]);
  
  // Format header row
  productsSheet.getRange(1, 1, 1, productHeaders.length)
    .setBackground("#1a472a")
    .setFontColor("#ffffff")
    .setFontWeight("bold");
  
  productsSheet.setFrozenRows(1);
  
  // ---- Orders Sheet ----
  let ordersSheet = ss.getSheetByName(CONFIG.ORDERS_SHEET);
  if (!ordersSheet) {
    ordersSheet = ss.insertSheet(CONFIG.ORDERS_SHEET);
  }
  
  const orderHeaders = [
    "Order ID", "Timestamp", "Customer Name", "Phone",
    "Address", "Items", "Subtotal", "Delivery", "Total", "Status"
  ];
  ordersSheet.getRange(1, 1, 1, orderHeaders.length).setValues([orderHeaders]);
  
  ordersSheet.getRange(1, 1, 1, orderHeaders.length)
    .setBackground("#1a472a")
    .setFontColor("#ffffff")
    .setFontWeight("bold");
  
  ordersSheet.setFrozenRows(1);
  
  Logger.log("Sheets initialized successfully!");
  SpreadsheetApp.getUi().alert("✅ Sheets created! Now paste the product data into the Products sheet.");
}
