# Upcoming Chapter 07 Notes — Modern C++ Strings & Text Handling

> Saved from `Essential C++ Tutorial Guide: Operators, Control Flow, and Modern Text Handling.txt` (Section 7) for **Chapter 07 — Arrays, Strings and Data Representation** (topics 4–8: C-style strings, `std::string`, string operations, `std::string_view`, character encoding fundamentals).

---

## 1. C-Style String Literals vs. `std::string`
- A double-quoted literal like `"Hello, world!"` is a C-style string literal (`const char[N]`, which decays to `const char*`)—a contiguous sequence of bytes in memory ending with an implicit null-terminator (`'\0'`).
- While C-style string literals are fine, C-style string variables (`char[]`, `char*`) are error-prone and should be avoided in modern C++.
- Use `std::string` from `<string>`. `std::string` manages its own memory dynamically, allowing it to grow or shrink to hold strings of any length, be reassigned freely, and be concatenated with `+`.

## 2. Safe String Input with `std::getline` and `std::ws`
- Extracting a `std::string` with `std::cin >> name` stops at the first whitespace character (`"John Doe"` only captures `"John"` and leaves `" Doe"` in the input buffer).
- To read a full line of text, use `std::getline()` together with `std::ws`:
```cpp
std::cout << "Enter your full name: ";
std::string name{};
std::getline(std::cin >> std::ws, name); // Ignores leading whitespace/newlines
```
- Passing `std::cin >> std::ws` is crucial when `std::getline()` follows `std::cin >>`, because `operator>>` leaves the trailing `'\n'` from Enter in the input stream, which would otherwise cause `std::getline()` to read an empty line.

## 3. Essential `std::string` Operations and Performance
- `length()` and `size()`: return number of characters (excluding `'\0'`) as unsigned `std::size_t`. Cast with `static_cast<int>(name.length())` or use `std::ssize(name)` (C++20) for a signed result. Note `capacity()` can differ from `size()`.
- `empty()`: returns `true` if the string has zero characters.
- `data()` and `c_str()`: return a pointer to the underlying null-terminated character array.
- `starts_with()` and `ends_with()` (C++20): check prefix/suffix and return `bool`.
- **Performance Rule:** Initializing or copying a `std::string` allocates memory and copies every character. Avoid passing `std::string` by value to functions—use `std::string_view` instead. (Returning a local `std::string` by value is usually fine thanks to move semantics / NRVO.)

## 4. `std::string_view` (C++17): Zero-Copy Read-Only Views
- From `<string_view>`, `std::string_view` provides read-only access to an existing string (a C-style string literal, `std::string`, or another `std::string_view`) without making a copy.
- **Flexible function parameters:** Both C-style strings and `std::string` implicitly convert to `std::string_view`, so `void printSV(std::string_view str)` accepts all three without copying.
- **Explicit conversion back:** `std::string_view` will not implicitly convert to `std::string`. Convert explicitly via `std::string s{ sv };` or `static_cast<std::string>(sv)`.
- **`constexpr` support:** `constexpr std::string_view s{ "Hello, world!" };` works at compile time.
- **Literal suffixes:** `using namespace std::string_literals;` gives `"goo"s` (`std::string`), while `using namespace std::string_view_literals;` gives `"moo"sv` (`std::string_view`).
- **Adjusting the view:** `remove_prefix(n)` and `remove_suffix(n)` shrink the visible window without modifying the underlying string. Reassigning the source string resets the view.

## 5. `std::string_view` Pitfalls: Dangling Views, Invalidation, and Null-Termination
1. **Dangling views from destroyed strings:** If the viewed `std::string` goes out of scope (e.g., nested block or returning a view to a local `std::string`), or initializing a `std::string_view` with a temporary `"Alex"s`, the view dangles -> Undefined Behavior. Returning a `std::string_view` to a C-style string literal is safe because string literals have static storage duration.
2. **Invalidation on modification:** Modifying a `std::string` can reallocate and invalidate any `std::string_view` viewing it. Revalidate by reassigning `sv = s;`.
3. **No guaranteed null-termination:** A `std::string_view` viewing a substring is not null-terminated. Never pass `sv.data()` to a function expecting a null-terminated C-style string; convert to `std::string` first.

| Context | Choose `std::string` When... | Choose `std::string_view` When... |
| :--- | :--- | :--- |
| **Variables** | You need to modify the text, store user input, or store a `std::string` return value | You need read-only access to an existing string that outlives the view, or a `constexpr` constant |
| **Function Parameters** | The function must modify its own copy of the string (rare) | The function only needs read-only access to the string (preferred default in C++17+) |
| **Return Types** | Returning a local `std::string` variable or parameter by value | Returning a C-style string literal or a `std::string_view` parameter |
