// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Shop {
    address public owner;
    uint256 public fee; // platform fee in basis points (e.g. 500 = 5%)
    uint256 private productCounter;
    uint256 private orderCounter;

    enum OrderStatus { PLACED, DELIVERED, CANCELLED }

    struct Product {
        uint256 id;
        string name;
        string description;
        uint256 price; // in wei
        uint256 stock;
        address owner;
        string imageUrl;
        bool exists;
    }

    struct Order {
        uint256 id;
        address buyer;
        uint256 productId;
        uint256 quantity;
        uint256 totalPrice;
        OrderStatus status;
        uint256 timestamp;
    }

    struct Buyer {
        address addr;
        uint256[] orderIds;
    }

    struct Cart {
        uint256 productId;
        uint256 quantity;
    }

    struct ShopStats {
        uint256 totalProducts;
        uint256 totalOrders;
        uint256 totalSellers;
        uint256 totalRevenue;
    }

    mapping(uint256 => Product) public products;
    mapping(uint256 => Order) public orders;
    mapping(address => Buyer) public buyers;
    mapping(address => uint256[]) public sellerProducts;
    mapping(address => bool) public isSeller;

    uint256[] private productIds;
    uint256[] private orderIds;
    address[] private sellerAddresses;

    ShopStats public stats;

    // Events
    event ProductCreated(uint256 indexed id, address indexed owner, string name, uint256 price);
    event ProductUpdated(uint256 indexed id, string name, uint256 price, uint256 stock);
    event ProductDeleted(uint256 indexed id);
    event OrderPlaced(uint256 indexed id, address indexed buyer, uint256 productId, uint256 quantity);
    event OrderDelivered(uint256 indexed id);
    event OrderCancelled(uint256 indexed id);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not platform owner");
        _;
    }

    modifier onlyProductOwner(uint256 productId) {
        require(products[productId].owner == msg.sender, "Not product owner");
        _;
    }

    modifier productExists(uint256 productId) {
        require(products[productId].exists, "Product does not exist");
        _;
    }

    modifier orderExists(uint256 orderId) {
        require(orders[orderId].id == orderId && orderId > 0, "Order does not exist");
        _;
    }

    constructor(uint256 _fee) {
        owner = msg.sender;
        fee = _fee;
    }

    // ─── Product Functions ───────────────────────────────────────────────

    function createProduct(
        string memory _name,
        string memory _description,
        uint256 _price,
        uint256 _stock,
        string memory _imageUrl
    ) public returns (uint256) {
        require(bytes(_name).length > 0, "Name required");
        require(_price > 0, "Price must be > 0");
        require(_stock > 0, "Stock must be > 0");

        productCounter++;
        uint256 newId = productCounter;

        products[newId] = Product({
            id: newId,
            name: _name,
            description: _description,
            price: _price,
            stock: _stock,
            owner: msg.sender,
            imageUrl: _imageUrl,
            exists: true
        });

        productIds.push(newId);
        sellerProducts[msg.sender].push(newId);

        if (!isSeller[msg.sender]) {
            isSeller[msg.sender] = true;
            sellerAddresses.push(msg.sender);
            stats.totalSellers++;
        }

        stats.totalProducts++;

        emit ProductCreated(newId, msg.sender, _name, _price);
        return newId;
    }

    function updateProduct(
        uint256 _productId,
        string memory _name,
        string memory _description,
        uint256 _price,
        uint256 _stock,
        string memory _imageUrl
    ) public productExists(_productId) onlyProductOwner(_productId) {
        require(_price > 0, "Price must be > 0");

        Product storage p = products[_productId];
        p.name = _name;
        p.description = _description;
        p.price = _price;
        p.stock = _stock;
        p.imageUrl = _imageUrl;

        emit ProductUpdated(_productId, _name, _price, _stock);
    }

    function deleteProduct(uint256 _productId)
        public
        productExists(_productId)
        onlyProductOwner(_productId)
    {
        products[_productId].exists = false;
        stats.totalProducts--;
        emit ProductDeleted(_productId);
    }

    function getProducts() public view returns (Product[] memory) {
        uint256 activeCount = 0;
        for (uint256 i = 0; i < productIds.length; i++) {
            if (products[productIds[i]].exists) activeCount++;
        }

        Product[] memory result = new Product[](activeCount);
        uint256 idx = 0;
        for (uint256 i = 0; i < productIds.length; i++) {
            if (products[productIds[i]].exists) {
                result[idx++] = products[productIds[i]];
            }
        }
        return result;
    }

    function getProduct(uint256 _productId) public view productExists(_productId) returns (Product memory) {
        return products[_productId];
    }

    function getSellerProducts(address _seller) public view returns (Product[] memory) {
        uint256[] memory ids = sellerProducts[_seller];
        uint256 activeCount = 0;
        for (uint256 i = 0; i < ids.length; i++) {
            if (products[ids[i]].exists) activeCount++;
        }
        Product[] memory result = new Product[](activeCount);
        uint256 idx = 0;
        for (uint256 i = 0; i < ids.length; i++) {
            if (products[ids[i]].exists) {
                result[idx++] = products[ids[i]];
            }
        }
        return result;
    }

    // ─── Order Functions ─────────────────────────────────────────────────

    function createOrder(uint256 _productId, uint256 _quantity)
        public
        payable
        productExists(_productId)
    {
        Product storage p = products[_productId];
        require(_quantity > 0, "Quantity must be > 0");
        require(p.stock >= _quantity, "Insufficient stock");

        uint256 total = p.price * _quantity;
        uint256 platformFee = (total * fee) / 10000;
        require(msg.value >= total, "Insufficient ETH sent");

        orderCounter++;
        uint256 newOrderId = orderCounter;

        orders[newOrderId] = Order({
            id: newOrderId,
            buyer: msg.sender,
            productId: _productId,
            quantity: _quantity,
            totalPrice: total,
            status: OrderStatus.PLACED,
            timestamp: block.timestamp
        });

        orderIds.push(newOrderId);
        buyers[msg.sender].addr = msg.sender;
        buyers[msg.sender].orderIds.push(newOrderId);

        p.stock -= _quantity;
        stats.totalOrders++;
        stats.totalRevenue += total;

        // Pay seller (minus fee)
        payTo(p.owner, total - platformFee);
        // Fee stays in contract (platform revenue)

        // Refund excess
        if (msg.value > total) {
            payTo(msg.sender, msg.value - total);
        }

        emit OrderPlaced(newOrderId, msg.sender, _productId, _quantity);
    }

    function cancelOrder(uint256 _orderId) public orderExists(_orderId) {
        Order storage o = orders[_orderId];
        require(o.buyer == msg.sender, "Not order buyer");
        require(o.status == OrderStatus.PLACED, "Cannot cancel");

        o.status = OrderStatus.CANCELLED;
        products[o.productId].stock += o.quantity;
        stats.totalRevenue -= o.totalPrice;

        emit OrderCancelled(_orderId);
    }

    function deliverOrder(uint256 _orderId) public orderExists(_orderId) {
        Order storage o = orders[_orderId];
        require(
            products[o.productId].owner == msg.sender,
            "Not seller"
        );
        require(o.status == OrderStatus.PLACED, "Cannot deliver");

        o.status = OrderStatus.DELIVERED;
        emit OrderDelivered(_orderId);
    }

    function getOrders() public view returns (Order[] memory) {
        Order[] memory result = new Order[](orderIds.length);
        for (uint256 i = 0; i < orderIds.length; i++) {
            result[i] = orders[orderIds[i]];
        }
        return result;
    }

    function getOrder(uint256 _orderId) public view orderExists(_orderId) returns (Order memory) {
        return orders[_orderId];
    }

    function getBuyerOrders(address _buyer) public view returns (Order[] memory) {
        uint256[] memory ids = buyers[_buyer].orderIds;
        Order[] memory result = new Order[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            result[i] = orders[ids[i]];
        }
        return result;
    }

    function getStats() public view returns (ShopStats memory) {
        return stats;
    }

    function totalCost(uint256 _productId, uint256 _quantity)
        public
        view
        productExists(_productId)
        returns (uint256)
    {
        return products[_productId].price * _quantity;
    }

    function payTo(address _to, uint256 _amount) internal {
        (bool sent, ) = payable(_to).call{value: _amount}("");
        require(sent, "Payment failed");
    }

    function withdrawFees() public onlyOwner {
        payTo(owner, address(this).balance);
    }

    receive() external payable {}
}
