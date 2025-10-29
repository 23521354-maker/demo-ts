let products: string[] = ["Laptop", "GPU", "SSD", "RAM DDR5"];

function addProduct(name: string) {
  if (!products.includes(name)) products.push(name);
}

addProduct("Mainboard");
console.log(products);
