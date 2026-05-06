class Context {
	title: string;
	owner: string;
	done: boolean;

	constructor(title: string) {
		this.title = title;
		this.owner = "";
		this.done = false;
	}
}

interface PipelineStep {
	execute(context: Context): void;
	introspect(): void;
}

class SetTitleStep implements PipelineStep {
	private title: string;

	constructor(title: string) {
		this.title = title;
	}

	execute(context: Context): void { // выполнить действие
		context.title = this.title;
	}

	introspect(): void { // вывести информацию о действии
		console.log(`SetTitle(${this.title})`);
	}
}

class SetOwnerStep implements PipelineStep {
	private owner: string;

	constructor(owner: string) {
		this.owner = owner;
	}

	execute(context: Context): void { 
		context.owner = this.owner;
	}

	introspect(): void {
		console.log(`SetOwner(${this.owner})`);
	}
}

class MarkDoneStep implements PipelineStep {
	execute(context: Context): void {
		context.done = true;
	}

	introspect(): void {
		console.log("MarkDone");
	}
}

class PrintStep implements PipelineStep {
	execute(context: Context): void {
		console.log("Task:");
		console.log(`title: ${context.title}`);
		console.log(`owner: ${context.owner || "none"}`);
		console.log(`done: ${context.done}`);
	}

	introspect(): void {
		console.log("Print");
	}
}

class Pipeline {
	steps: PipelineStep[] = [];

	execute(context: Context): void {
		for (const step of this.steps) {
			step.execute(context);
		}
	}
}

function main(): void {
	const pipeline = new Pipeline();

	// Тестовая конфигурация
	pipeline.steps.push(new SetTitleStep("Write report"));
	pipeline.steps.push(new SetOwnerStep("Nadejda"));
	pipeline.steps.push(new MarkDoneStep());
	pipeline.steps.push(new PrintStep());

	console.log("=== Introspection ===");
	for (const step of pipeline.steps) {
		step.introspect();
	}

	console.log("\n=== Execute ===");
	const context = new Context("Initial");
	pipeline.execute(context);
}

main();
