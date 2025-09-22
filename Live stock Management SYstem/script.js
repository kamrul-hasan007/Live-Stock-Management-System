const form = document.getElementById("stock-form");
const tableBody = document.querySelector("#stock-table tbody");
let totalCostEl = document.getElementById("total-cost");
let totalSalesEl = document.getElementById("total-sales");
let grossProfitEl = document.getElementById("gross-profit");

const isAdmin = true;
let stockList = [];

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("product-name").value.trim();
  const qty = parseInt(document.getElementById("product-qty").value);
  const cost = parseFloat(document.getElementById("product-cost").value);
  const sell = parseFloat(document.getElementById("product-sell").value);
  const date = document.getElementById("product-date").value;
  const imageFile = document.getElementById("product-image").files[0];

  let imageUrl = "https://via.placeholder.com/50";
  if (imageFile) {
    imageUrl = URL.createObjectURL(imageFile);
  }

  stockList.push({ name, qty, cost, sell, image: imageUrl, date });
  form.reset();
  renderTable();
});

function renderTable() {
  tableBody.innerHTML = "";
  let totalCost = 0, totalSales = 0;

  stockList.forEach((item, index) => {
    const itemCost = item.qty * item.cost;
    const itemSales = item.qty * item.sell;
    const profit = itemSales - itemCost;
    totalCost += itemCost;
    totalSales += itemSales;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td><img src="${item.image}" alt="product image" class="product-image-preview" /></td>
      <td>${item.name}</td>
      <td>${item.qty}</td>
      <td>$${item.cost.toFixed(2)}</td>
      <td>${isAdmin ? `<input class='edit-price modern-input' type='number' min='0' value='${item.sell}' onchange='updateSellPrice(${index}, this.value)'>` : `$${item.sell.toFixed(2)}`}</td>
      <td>$${itemCost.toFixed(2)}</td>
      <td>$${itemSales.toFixed(2)}</td>
      <td>$${profit.toFixed(2)}</td>
      <td>${item.date}</td>
      <td>
        <button class="btn-delete" onclick="deleteItem(${index})">🗑️</button>
        ${isAdmin ? `<button class="btn-edit" onclick="editItemImage(${index})">🖼️</button>` : ""}
      </td>
    `;
    tableBody.appendChild(row);
  });

  totalCostEl.textContent = `$${totalCost.toFixed(2)}`;
  totalSalesEl.textContent = `$${totalSales.toFixed(2)}`;
  grossProfitEl.textContent = `$${(totalSales - totalCost).toFixed(2)}`;
}

function deleteItem(index) {
  stockList.splice(index, 1);
  renderTable();
}

function updateSellPrice(index, newPrice) {
  stockList[index].sell = parseFloat(newPrice);
  renderTable();
}

function editItemImage(index) {
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.onchange = () => {
    const file = fileInput.files[0];
    if (file) {
      stockList[index].image = URL.createObjectURL(file);
      renderTable();
    }
  };
  fileInput.click();
}

function printSection(id) {
  const table = document.getElementById(id).outerHTML;
  const newWin = window.open("", "", "width=800,height=600");
  newWin.document.write(`<html><head><title>Print</title><style>body{font-family:sans-serif;padding:20px;} table{width:100%;border-collapse:collapse;} th,td{border:1px solid #ccc;padding:8px;text-align:center;}</style></head><body><h2>Stock Report</h2>${table}</body></html>`);
  newWin.document.close();
  newWin.print();
}

function printSummary() {
  const summary = document.querySelector(".summary").outerHTML;
  const newWin = window.open("", "", "width=600,height=400");
  newWin.document.write(`<html><head><title>Balance Sheet</title><style>body{font-family:sans-serif;padding:20px;}</style></head><body><h2>Balance Sheet</h2>${summary}</body></html>`);
  newWin.document.close();
  newWin.print();
}

function generateInvoice() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Invoice - Stock Sales", 14, 20);
  doc.setFontSize(12);

  let y = 30;
  let totalCost = 0, totalSales = 0;

  stockList.forEach((item, i) => {
    const itemCost = item.qty * item.cost;
    const itemSales = item.qty * item.sell;
    const profit = itemSales - itemCost;

    totalCost += itemCost;
    totalSales += itemSales;

    doc.text(
      `${i + 1}. ${item.name} (${item.date}) - Qty: ${item.qty}, Cost: $${item.cost.toFixed(2)}, Sell: $${item.sell.toFixed(2)}, Profit: $${profit.toFixed(2)}`,
      14,
      y
    );
    y += 10;
  });

  y += 10;
  doc.text(`Total Cost: $${totalCost.toFixed(2)}`, 14, y);
  doc.text(`Total Sales: $${totalSales.toFixed(2)}`, 14, y + 10);
  doc.text(`Gross Profit: $${(totalSales - totalCost).toFixed(2)}`, 14, y + 20);

  doc.save("invoice.pdf");
}
