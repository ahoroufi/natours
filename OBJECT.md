# JavaScript Pro: Sections 2–5

Course: *JavaScript Pro: Mastering Advanced Concepts and Techniques* by Colt Steele.

These study notes summarize the [public Udemy curriculum](https://www.udemy.com/course/pro-javascript/), rather than the full lecture recordings. Section numbering includes the introduction as section 1.

## Section 2: Object Oriented JavaScript

Objects combine state and behavior. Classes organize reusable objects; constructors initialize instances, and instance methods operate on their data through `this`. Inheritance uses `extends` and `super` to reuse or customize parent behavior. Static members belong to the class and support utilities or factories. Practice includes bank accounts, ebooks, and array utilities.

### Example: Classes, inheritance, and static methods

The following examples are original illustrations of the concepts, not copied course exercises.

```js
class Account {
  constructor(owner, balance = 0) {
    this.owner = owner;
    this.balance = balance;
  }

  deposit(amount) {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new RangeError('Deposit must be a positive, finite number');
    }
    this.balance += amount;
  }

  static open(owner) {
    return new Account(owner);
  }
}

class SavingsAccount extends Account {
  constructor(owner, balance, rate) {
    super(owner, balance); // Initialize inherited properties first.
    this.rate = rate;
  }

  addInterest() {
    this.balance += this.balance * this.rate;
  }
}

const account = Account.open('Sam'); // Static method: called on the class.
account.deposit(50);                // Instance method: called on an object.
console.log(account.balance);       // 50

const savings = new SavingsAccount('Alex', 100, 0.05);
savings.deposit(100); // Inherited method.
savings.addInterest();
console.log(savings.balance); // 210
```

## Section 3: OOP: Newer Features in JavaScript

Getters expose computed values as properties; setters validate or transform assignments. Public fields declare instance state, while `#` private fields and methods restrict access to class internals. Static initialization blocks handle more complex class-level setup.

### Example: Controlled access to private state

```js
class Circle {
  label = 'Circle'; // Public instance field.
  #radius;
  static unit;

  static {
    this.unit = 'cm'; // Runs once when the class is evaluated.
  }

  constructor(radius) {
    this.radius = radius; // Use the setter to validate initial state.
  }

  #validateRadius(value) {
    if (!Number.isFinite(value) || value <= 0) {
      throw new RangeError('Radius must be a positive, finite number');
    }
  }

  get radius() {
    return this.#radius;
  }

  set radius(value) {
    this.#validateRadius(value);
    this.#radius = value;
  }

  get diameter() {
    return this.#radius * 2;
  }
}

const circle = new Circle(3);
console.log(circle.diameter); // 6: property access invokes the getter.
circle.radius = 5;            // Assignment invokes the setter.
console.log(circle.diameter); // 10
console.log(Circle.unit);     // 'cm'
// circle.radius = -1;        // Throws RangeError.
// circle.#radius;            // SyntaxError: private access outside the class.
```

## Section 4: The Mysterious Keyword "This"

For ordinary functions, `this` depends on invocation. Method calls use the receiving object. `call` and `apply` choose a receiver immediately; `bind` creates a function with a fixed receiver and optional preset arguments. Timers and event callbacks can lose method context. Arrow functions inherit surrounding `this`.

### Example: Choosing and preserving `this`

```js
const person = {
  name: 'Sam',
  greet(prefix, punctuation) {
    'use strict';
    return `${prefix}, ${this.name}${punctuation}`;
  },
};

console.log(person.greet('Hello', '!')); // 'Hello, Sam!'

const greet = person.greet;
// greet('Hello', '!'); // TypeError: this is undefined in this strict function.

console.log(greet.call({ name: 'Alex' }, 'Hi', '!')); // 'Hi, Alex!'
console.log(greet.apply({ name: 'Jo' }, ['Hey', '.'])); // 'Hey, Jo.'

const greetSam = greet.bind(person, 'Welcome');
console.log(greetSam('!')); // 'Welcome, Sam!'
```

`call` takes individual arguments; `apply` takes an array-like collection. `bind` returns a new function without invoking it.

```js
class Counter {
  count = 0;

  incrementLater() {
    setTimeout(() => {
      this.count += 1; // Arrow callback inherits this from incrementLater().
      console.log(this.count); // 1
    }, 0);
  }
}

const counter = new Counter();
counter.incrementLater();
```

The arrow preserves the method's receiver; it does not automatically bind the enclosing method if that method is detached.

## Section 5: OOP Under The Hood: Prototypes, New, & More!

Classes build on prototypes. `new` creates and initializes an instance linked to its constructor's prototype. Shared methods and inherited properties are resolved through the prototype chain. Distinguish a constructor's `.prototype` from an object's prototype; inspect or create links with `Object.getPrototypeOf`, `Object.create`, and related APIs.

### Example: Sharing behavior through a prototype

```js
function Dog(name) {
  this.name = name; // Own property on each instance.
}

Dog.prototype.bark = function () {
  return `${this.name} says woof!`;
};

const luna = new Dog('Luna');
const milo = new Dog('Milo');

console.log(luna.bark()); // 'Luna says woof!'
console.log(luna.bark === milo.bark); // true: one shared function.
console.log(Object.hasOwn(luna, 'name')); // true
console.log(Object.hasOwn(luna, 'bark')); // false: inherited method.
console.log(Object.getPrototypeOf(luna) === Dog.prototype); // true

const puppy = Object.create(Dog.prototype);
puppy.name = 'Pip'; // Object.create does not invoke the Dog constructor.
console.log(puppy.bark()); // 'Pip says woof!'
console.log(Dog.prototype.isPrototypeOf(puppy)); // true
```

For `luna.bark`, lookup checks `luna`, then `Dog.prototype`. The chain continues through `Object.prototype` and ends at `null`. Class instance methods are shared through prototypes in a similar way; class fields are created on each instance.
