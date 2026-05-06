enum OrderStatus {
	Draft = "Draft",
	Created = "Created",
	Paid = "Paid",
}

// Mutable модели (используются внутри билдера)
class MutableCustomer {
	id: number = 0;
	name: string = "";
	email: string = "";
}

class MutableProduct {
	id: number = 0;
	title: string = "";
	price: number = 0;
}

class MutableOrderItem {
	product: MutableProduct | null = null;
	quantity: number = 1;
}

class MutableOrder {
	id: number = 0;
	customer: MutableCustomer | null = null;
	items: MutableOrderItem[] = [];
	status: OrderStatus = OrderStatus.Draft;
}

// Immutable модели (результат build)
class Customer {
	readonly id: number;
	readonly name: string;
	readonly email: string;

	constructor(id: number, name: string, email: string) {
		if (id <= 0) throw new Error("Customer id должен быть > 0");
		if (name.trim() === "") throw new Error("Customer name пустой");
		if (!email.includes("@")) throw new Error("Customer email некорректный");
		this.id = id;
		this.name = name;
		this.email = email;
	}
}

class Product {
	readonly id: number;
	readonly title: string;
	readonly price: number;

	constructor(id: number, title: string, price: number) {
		if (id <= 0) throw new Error("Product id должен быть > 0");
		if (title.trim() === "") throw new Error("Product title пустой");
		if (price <= 0) throw new Error("Product price должен быть > 0");
		this.id = id;
		this.title = title;
		this.price = price;
	}
}

class OrderItem {
	readonly product: Product;
	readonly quantity: number;

	constructor(product: Product, quantity: number) {
		if (quantity <= 0) throw new Error("OrderItem quantity должен быть > 0");
		this.product = product;
		this.quantity = quantity;
	}

	getSum(): number {
		return this.product.price * this.quantity;
	}
}

class Order {
	readonly id: number;
	readonly customer: Customer;
	readonly items: OrderItem[];
	readonly status: OrderStatus;

	constructor(id: number, customer: Customer, items: OrderItem[], status: OrderStatus) {
		if (id <= 0) throw new Error("Order id должен быть > 0");
		if (items.length === 0) throw new Error("Order items пустой");
		this.id = id;
		this.customer = customer;
		this.items = items;
		this.status = status;
	}

	getTotal(): number {
		let total = 0;
		for (const item of this.items) {
			total += item.getSum();
		}
		return total;
	}
}

class CustomerBuilder {
	private model: MutableCustomer = new MutableCustomer();

	setId(id: number): CustomerBuilder {
		this.model.id = id;
		return this;
	}

	setName(name: string): CustomerBuilder {
		this.model.name = name;
		return this;
	}

	setEmail(email: string): CustomerBuilder {
		this.model.email = email;
		return this;
	}

	// Высокоуровневая настройка 2 полей сразу
	// Общее правило: чистим пробелы и делаем email в lower case
	setContact(name: string, email: string): CustomerBuilder {
		this.model.name = name.trim();
		this.model.email = email.trim().toLowerCase();
		return this;
	}

	// Копирование части данных из другого билдера
	copyContactFrom(other: CustomerBuilder): CustomerBuilder {
		this.model.name = other.model.name;
		this.model.email = other.model.email;
		return this;
	}

	build(): Customer {
		return new Customer(this.model.id, this.model.name, this.model.email);
	}
}

class ProductBuilder {
	private model: MutableProduct = new MutableProduct();

	setId(id: number): ProductBuilder {
		this.model.id = id;
		return this;
	}

	setTitle(title: string): ProductBuilder {
		this.model.title = title;
		return this;
	}

	setPrice(price: number): ProductBuilder {
		this.model.price = price;
		return this;
	}

	build(): Product {
		return new Product(this.model.id, this.model.title, this.model.price);
	}
}

class OrderItemBuilder {
	private model: MutableOrderItem = new MutableOrderItem();

	setProduct(product: Product): OrderItemBuilder {
		// Переносим immutable Product во внутреннюю mutable-модель
		const mutableProduct = new MutableProduct();
		mutableProduct.id = product.id;
		mutableProduct.title = product.title;
		mutableProduct.price = product.price;

		this.model.product = mutableProduct;
		return this;
	}

	setQuantity(quantity: number): OrderItemBuilder {
		this.model.quantity = quantity;
		return this;
	}

	build(): OrderItem {
		if (this.model.product === null) throw new Error("OrderItem: product не задан");

		const product = new Product(
			this.model.product.id,
			this.model.product.title,
			this.model.product.price
		);

		return new OrderItem(product, this.model.quantity);
	}
}

class OrderBuilder {
	private model: MutableOrder = new MutableOrder();

	setId(id: number): OrderBuilder {
		this.model.id = id;
		return this;
	}

	setCustomer(customer: Customer): OrderBuilder {
		const mutableCustomer = new MutableCustomer();
		mutableCustomer.id = customer.id;
		mutableCustomer.name = customer.name;
		mutableCustomer.email = customer.email;

		this.model.customer = mutableCustomer;
		return this;
	}

	addItem(item: OrderItem): OrderBuilder {
		const mutableItem = new MutableOrderItem();

		const mutableProduct = new MutableProduct();
		mutableProduct.id = item.product.id;
		mutableProduct.title = item.product.title;
		mutableProduct.price = item.product.price;

		mutableItem.product = mutableProduct;
		mutableItem.quantity = item.quantity;

		this.model.items.push(mutableItem);
		return this;
	}

	setStatus(status: OrderStatus): OrderBuilder {
		this.model.status = status;
		return this;
	}

	build(): Order {
		if (this.model.customer === null) throw new Error("Order: customer не задан");

		const customer = new Customer(
			this.model.customer.id,
			this.model.customer.name,
			this.model.customer.email
		);

		const items: OrderItem[] = [];
		for (const mutableItem of this.model.items) {
			if (mutableItem.product === null) {
				throw new Error("Order: у item отсутствует product");
			}

			const product = new Product(
				mutableItem.product.id,
				mutableItem.product.title,
				mutableItem.product.price
			);

			items.push(new OrderItem(product, mutableItem.quantity));
		}

		return new Order(this.model.id, customer, items, this.model.status);
	}
}

function main(): void {
	const customerTemplate = new CustomerBuilder()
		.setId(99)
		.setContact("Nadejda", "NADEJDA@MAIL.COM");

	const customer = new CustomerBuilder()
		.setId(1)
		/*
		.setName("Nadejda")
		.setEmail("nadejda@mail.com")
		*/
		.copyContactFrom(customerTemplate)
		.build();

	const product1 = new ProductBuilder()
		.setId(100)
		.setTitle("Laptop")
		.setPrice(1200.5)
		.build();

	const product2 = new ProductBuilder()
		.setId(101)
		.setTitle("Mouse")
		.setPrice(25.0)
		.build();

	const item1 = new OrderItemBuilder()
		.setProduct(product1)
		.setQuantity(1)
		.build();

	const item2 = new OrderItemBuilder()
		.setProduct(product2)
		.setQuantity(2)
		.build();

	const order = new OrderBuilder()
		.setId(500)
		.setCustomer(customer)
		.addItem(item1)
		.addItem(item2)
		.setStatus(OrderStatus.Created)
		.build();

	console.log("=== Результат сборки заказа ===");
	console.log("Order id:", order.id);
	console.log("Customer:", order.customer.name, order.customer.email);
	console.log("Status:", order.status);
	console.log("Items count:", order.items.length);

	for (const item of order.items) {
		console.log("-", item.product.title, "x", item.quantity, "=", item.getSum());
	}

	console.log("Total:", order.getTotal());
}

main();

// ── Допы ──────────────────────────────────────────────────
// Done: Высокоуровневая функция настройки нескольких полей сразу: +метод setContact(name, email) в CustomerBuilder
// внутри инкапсулировано общее правило: trim для name/email и lower case для email
