var products = ["Laptop", "GPU", "SSD", "RAM DDR5"];
function addProduct(name) {
    if (!products.includes(name))
        products.push(name);
}
addProduct("Mainboard");
console.log(products);
