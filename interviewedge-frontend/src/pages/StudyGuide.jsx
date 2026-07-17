import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const STUDY_DATA = {
  'Frontend Developer': {
    color: '#4f46e5',
    bg: '#eef2ff',
    icon: '💻',
    sections: [
      {
        title: 'HTML & CSS',
        icon: '🎨',
        questions: [
          {
            q: 'What is the difference between display: block, inline, and inline-block?',
            a: 'Block elements take up the full width and start on a new line (e.g. div, p). Inline elements only take up as much width as needed and do not start on a new line (e.g. span, a). Inline-block combines both — sits inline but allows width/height to be set like a block element.',
            tip: 'Common interview question — know examples of each type.',
          },
          {
            q: 'What is the CSS Box Model?',
            a: 'Every HTML element is a box consisting of: Content (the actual content), Padding (space between content and border), Border (surrounds the padding), and Margin (space outside the border). The total width = content + padding + border + margin.',
            tip: 'Draw it out in your mind — interviewers often ask this visually.',
          },
          {
            q: 'What is the difference between Flexbox and CSS Grid?',
            a: 'Flexbox is one-dimensional — it arranges items in a row or column. Grid is two-dimensional — it arranges items in rows AND columns simultaneously. Use Flexbox for navigation bars or aligning items in one direction. Use Grid for full page layouts.',
            tip: 'Be ready to write a small code example for each.',
          },
          {
            q: 'What is CSS specificity and how does it work?',
            a: 'Specificity determines which CSS rule is applied when multiple rules target the same element. It is calculated as: Inline styles (1000) > ID selectors (100) > Class/attribute selectors (10) > Element selectors (1). The higher the specificity score, the higher the priority.',
            tip: '!important overrides all specificity — mention this.',
          },
          {
            q: 'What are semantic HTML elements and why are they important?',
            a: 'Semantic elements clearly describe their meaning — e.g. <header>, <nav>, <main>, <article>, <footer>. They improve accessibility (screen readers understand the structure), improve SEO (search engines understand page structure), and make code more readable.',
            tip: 'Contrast with non-semantic elements like <div> and <span>.',
          },
          {
            q: 'What is the difference between position: relative, absolute, fixed, and sticky?',
            a: 'Relative positions the element relative to its normal position without removing it from the document flow. Absolute positions it relative to the nearest positioned ancestor and removes it from the flow. Fixed positions it relative to the viewport — it stays in place when scrolling. Sticky is a hybrid — it behaves like relative until a scroll threshold, then acts like fixed.',
            tip: 'A common interview question — draw a mental picture of each one.',
          },
          {
            q: 'What are CSS variables and how do you use them?',
            a: 'CSS variables (custom properties) are defined with -- prefix inside a selector, usually :root for global scope. Example: :root { --primary-color: #4f46e5; }. They are accessed using var(--primary-color). They make theming easier, reduce repetition, and can be changed dynamically with JavaScript.',
            tip: 'Mention that CSS variables cascade and can be overridden in child elements.',
          },
          {
            q: 'What is responsive design and how do you implement it?',
            a: 'Responsive design makes websites work well on all screen sizes. Techniques include: using CSS media queries to apply different styles at different breakpoints, using relative units like %, em, rem instead of fixed px, using Flexbox and Grid for flexible layouts, setting a proper viewport meta tag, and designing mobile-first. Frameworks like Bootstrap provide a responsive grid system out of the box.',
            tip: 'Always mention the viewport meta tag: <meta name="viewport" content="width=device-width, initial-scale=1">.',
          },
          {
            q: 'What is the difference between em, rem, px, and % in CSS?',
            a: 'px is an absolute unit. em is relative to the font size of the parent element — it compounds when nested. rem (root em) is relative to the root element font size — much more predictable than em. % is relative to the parent element\'s corresponding property. Best practice: use rem for font sizes, px for borders and shadows, % for widths.',
            tip: 'Default root font size is 16px, so 1rem = 16px. Setting html { font-size: 62.5% } makes 1rem = 10px for easier math.',
          },
          {
            q: 'What are CSS pseudo-classes and pseudo-elements?',
            a: 'Pseudo-classes select elements in a specific state using a single colon — e.g. :hover, :focus, :nth-child(), :first-child. Pseudo-elements create virtual elements using double colons — e.g. ::before, ::after, ::placeholder, ::first-line. Pseudo-classes target existing elements in a state; pseudo-elements create new virtual elements.',
            tip: '::before and ::after require the content property to be set (even if empty).',
          },
          {
            q: 'What is the difference between visibility: hidden and display: none?',
            a: 'display: none removes the element from the document flow entirely — it takes up no space and is not accessible to screen readers. visibility: hidden hides the element visually but it still occupies its space in the layout and remains in the accessibility tree (though most screen readers skip it). Use display: none to fully remove something, visibility: hidden when you want to preserve layout spacing.',
            tip: 'There is also opacity: 0 — the element stays visible in layout AND is still clickable, unlike the other two.',
          },
          {
            q: 'What are CSS combinators (descendant, child, adjacent sibling, general sibling)?',
            a: 'Descendant combinator (space) selects all matching descendants: div p. Child combinator (>) selects only direct children: div > p. Adjacent sibling (+) selects the element immediately following another: h1 + p. General sibling (~) selects all matching siblings after an element: h1 ~ p. Combinators let you target elements precisely without adding extra classes.',
            tip: 'Child combinator (>) is often preferred over descendant selectors for predictable, less "leaky" styling.',
          },
          {
            q: 'What is the difference between relative and absolute units in responsive design, and when do you avoid px?',
            a: 'Absolute units (px, pt) do not scale with user or browser font-size settings, which can hurt accessibility for users who increase their default font size. Relative units (rem, em, %, vw, vh) scale proportionally. For font sizes and spacing, rem is generally preferred since it respects user preferences while staying predictable (unlike em, which compounds with nesting).',
            tip: 'Accessibility audits often flag fixed px font sizes — mention this as a best practice you follow.',
          },
          {
            q: 'How does CSS handle stacking context and the z-index property?',
            a: 'z-index only works on positioned elements (position other than static) and controls which element appears on top when they overlap. A stacking context is a group of elements that are layered together — properties like position + z-index, opacity < 1, or transform can create a new stacking context. z-index values are only compared within the same stacking context, which is why a very high z-index sometimes still does not "win" against a sibling.',
            tip: 'If z-index isn\'t working, the usual culprit is that the elements are in different stacking contexts, not that the number is too low.',
          },
          {
            q: 'What is the difference between CSS Grid template-columns using fr units vs fixed widths?',
            a: 'The fr unit represents a fraction of the remaining free space in the grid container, so grid-template-columns: 1fr 2fr splits space proportionally and adapts automatically to container size changes. Fixed widths (px) do not adapt — they stay the same regardless of container size, which can cause overflow or wasted space on different screens. fr units are generally preferred for responsive grid layouts, combined with minmax() for flexible-but-bounded columns.',
            tip: 'Mention minmax(200px, 1fr) as a common pattern — never smaller than 200px, but grows to fill space.',
          },
        ],
      },
      {
        title: 'JavaScript',
        icon: '⚡',
        questions: [
          {
            q: 'What is the difference between var, let, and const?',
            a: 'var is function-scoped and hoisted to the top of its scope. let is block-scoped and not hoisted. const is also block-scoped but its value cannot be reassigned after declaration (though object properties can be mutated). Always prefer const, use let when reassignment is needed, avoid var.',
            tip: 'Mention hoisting and temporal dead zone for let/const.',
          },
          {
            q: 'What is a closure in JavaScript?',
            a: 'A closure is a function that remembers the variables from its outer scope even after the outer function has returned. This happens because functions in JavaScript form closures over the scope in which they were created. Closures are used for data privacy, factory functions, and callbacks.',
            tip: 'Give a simple code example: a counter function that uses closure.',
          },
          {
            q: 'What is the difference between == and ===?',
            a: '== is the loose equality operator — it compares values after type coercion (e.g. "5" == 5 is true). === is the strict equality operator — it compares both value AND type without coercion (e.g. "5" === 5 is false). Always prefer === to avoid unexpected bugs.',
            tip: 'Give an example like null == undefined (true) vs null === undefined (false).',
          },
          {
            q: 'What are Promises and async/await in JavaScript?',
            a: 'A Promise is an object representing the eventual result of an asynchronous operation — it can be pending, fulfilled, or rejected. async/await is syntactic sugar over Promises that makes asynchronous code look and behave like synchronous code. async functions always return a Promise; await pauses execution until the Promise resolves.',
            tip: 'Show how the same logic looks with .then() vs async/await.',
          },
          {
            q: 'What is event delegation in JavaScript?',
            a: 'Event delegation is a technique where instead of adding event listeners to each child element, you add one listener to a parent element and use event.target to identify which child was clicked. This is more efficient for dynamic content and reduces memory usage.',
            tip: 'Great follow-up: explain event bubbling which makes delegation possible.',
          },
          {
            q: 'What is the difference between null and undefined in JavaScript?',
            a: 'undefined means a variable has been declared but not assigned a value — it is the default value. null is an intentional absence of value — it is explicitly assigned. typeof undefined returns "undefined" while typeof null returns "object" (a known JavaScript bug). Use null when you want to explicitly clear a value.',
            tip: 'null == undefined is true but null === undefined is false.',
          },
          {
            q: 'What is the event loop in JavaScript?',
            a: 'JavaScript is single-threaded but handles async operations via the event loop. The call stack executes synchronous code. Async callbacks (setTimeout, fetch) go to the Web APIs, then to the callback queue. The event loop continuously checks if the call stack is empty and moves items from the callback queue to the stack. Promises use the microtask queue which has higher priority than the callback queue.',
            tip: 'The order is: synchronous code → microtasks (Promises) → macrotasks (setTimeout).',
          },
          {
            q: 'What are arrow functions and how are they different from regular functions?',
            a: 'Arrow functions have shorter syntax and do not have their own "this" binding — they inherit "this" from the surrounding scope. They cannot be used as constructors (no new keyword), do not have arguments object, and cannot be used as generator functions. They are ideal for callbacks and array methods like map, filter, reduce.',
            tip: 'The most important difference is the lexical "this" — critical for understanding React class components and event handlers.',
          },
          {
            q: 'What is destructuring in JavaScript?',
            a: 'Destructuring allows you to extract values from arrays or properties from objects into distinct variables. Array destructuring: const [a, b] = [1, 2]. Object destructuring: const { name, age } = person. You can rename variables, set defaults, and use rest syntax. It is widely used in React for props and state.',
            tip: 'Show nested destructuring: const { address: { city } } = user.',
          },
          {
            q: 'What is the difference between map(), filter(), and reduce()?',
            a: 'map() transforms each element and returns a new array of the same length. filter() returns a new array with only elements that pass a condition. reduce() reduces the array to a single value by accumulating results. All three are pure functions that do not modify the original array.',
            tip: 'Know their signatures: map(fn), filter(fn), reduce(fn, initialValue).',
          },
          {
            q: 'What is localStorage and sessionStorage?',
            a: 'Both are Web Storage APIs for storing key-value data in the browser. localStorage persists data even after the browser is closed — no expiry. sessionStorage stores data only for the duration of the browser session — cleared when the tab closes. Both store only strings (use JSON.stringify/parse for objects). Neither should store sensitive data as they are accessible via JavaScript.',
            tip: 'Contrast with cookies: cookies are sent to the server with every request, storage is client-side only.',
          },
          {
            q: 'What is hoisting in JavaScript?',
            a: 'Hoisting is JavaScript\'s behavior of moving variable and function declarations to the top of their scope during compilation, before code executes. var declarations are hoisted and initialized as undefined. let and const are hoisted but not initialized — accessing them before their declaration throws a ReferenceError (the "temporal dead zone"). Function declarations are fully hoisted (including their body), so they can be called before they appear in the code.',
            tip: 'Function expressions and arrow functions assigned to variables are NOT hoisted the same way — only the variable declaration is.',
          },
          {
            q: 'What is the difference between call, apply, and bind?',
            a: 'All three let you explicitly set the "this" value for a function. call(thisArg, arg1, arg2) invokes the function immediately with arguments passed individually. apply(thisArg, [args]) invokes immediately with arguments as an array. bind(thisArg) does NOT invoke the function — it returns a new function with "this" permanently bound, which you can call later.',
            tip: 'Memory trick: "A"pply takes an "A"rray of arguments; "C"all takes a "C"omma-separated list.',
          },
          {
            q: 'What are higher-order functions?',
            a: 'A higher-order function is a function that either takes another function as an argument, returns a function, or both. Array methods like map, filter, and reduce are higher-order functions because they accept a callback. They enable functional programming patterns like composition and currying, and make code more declarative and reusable.',
            tip: 'Give an example: a function that returns a customized multiplier, e.g. const multiplyBy = n => x => x * n.',
          },
          {
            q: 'What is debouncing and throttling, and how do they differ?',
            a: 'Both control how often a function runs in response to frequent events (scroll, resize, keystroke). Debouncing delays execution until a pause in events occurs — e.g. only search after the user stops typing for 300ms. Throttling ensures a function runs at most once every fixed interval, regardless of how many events fire — e.g. only handle a scroll event once every 200ms. Use debounce for search-as-you-type, throttle for scroll-position tracking.',
            tip: 'A classic follow-up: implement a simple debounce function using setTimeout and clearTimeout.',
          },
          {
            q: 'What is the difference between shallow copy and deep copy in JavaScript?',
            a: 'A shallow copy duplicates only the top-level properties — nested objects/arrays are still shared by reference (e.g. {...obj} or Object.assign()). A deep copy recursively duplicates all nested levels so the copy is completely independent of the original. Deep copies can be made with structuredClone(), JSON.parse(JSON.stringify(obj)) (loses functions/undefined/dates), or a library like lodash\'s cloneDeep.',
            tip: 'JSON-based deep cloning silently drops functions, undefined values, and converts Dates to strings — mention this limitation.',
          },
        ],
      },
      {
        title: 'React / Vue / Angular',
        icon: '⚛️',
        questions: [
          {
            q: 'What is the difference between state and props in React?',
            a: 'Props are read-only data passed from a parent component to a child component — they cannot be modified by the child. State is internal data managed within a component that can change over time using setState or useState. When either changes, the component re-renders.',
            tip: 'Props flow down, events/callbacks flow up — mention this pattern.',
          },
          {
            q: 'What is the Virtual DOM and how does React use it?',
            a: 'The Virtual DOM is a lightweight JavaScript representation of the real DOM. When state changes, React creates a new Virtual DOM tree and compares it with the previous one (diffing). Only the differences are then applied to the real DOM (reconciliation), making updates fast and efficient.',
            tip: 'Contrast with Angular\'s change detection or Vue\'s reactivity system.',
          },
          {
            q: 'What is useEffect and when would you use it?',
            a: 'useEffect is a React hook that runs side effects after rendering. It replaces lifecycle methods like componentDidMount, componentDidUpdate, and componentWillUnmount. You use it for data fetching, subscriptions, DOM manipulation, or timers. The dependency array controls when it runs.',
            tip: 'Explain the cleanup function and why it prevents memory leaks.',
          },
          {
            q: 'What is the difference between useMemo and useCallback?',
            a: 'useMemo memoizes the result of a computation — it re-runs only when its dependencies change, useful for expensive calculations. useCallback memoizes a function definition — it returns the same function reference unless dependencies change, useful for preventing unnecessary re-renders of child components.',
            tip: 'Both are performance optimizations — only use when needed.',
          },
          {
            q: 'How does React Router handle navigation?',
            a: 'React Router uses a component-based approach to navigation. <BrowserRouter> wraps the app, <Routes> holds all route definitions, and <Route path="/x" element={<Component/>}> maps URLs to components. The <Link> component handles navigation without page reloads, and useNavigate() provides programmatic navigation.',
            tip: 'Mention protected routes for authenticated pages.',
          },
          {
            q: 'What is the Context API and when would you use it?',
            a: 'The Context API allows you to share state across the component tree without prop drilling. You create a context with React.createContext(), provide a value with a Provider component, and consume it using useContext(). Use it for global state like authentication, theme, or language. For complex state, combine it with useReducer.',
            tip: 'Context re-renders all consumers when the value changes — use carefully for performance.',
          },
          {
            q: 'What is the difference between controlled and uncontrolled components?',
            a: 'A controlled component has its form data controlled by React state — the input value is set by state and changes via onChange. An uncontrolled component stores its data in the DOM and is accessed via a ref using useRef(). Controlled components are the React-recommended approach as they give full control over form data.',
            tip: 'useRef is the key difference — it accesses DOM elements directly without re-rendering.',
          },
          {
            q: 'What is prop drilling and how do you avoid it?',
            a: 'Prop drilling is passing props through multiple levels of components that do not need them, just to reach a deeply nested child. It makes code hard to maintain. Solutions include: Context API for global state, state management libraries like Redux or Zustand, component composition, or moving state closer to where it is used.',
            tip: 'Always ask yourself — does this component actually need this prop, or is it just passing it along?',
          },
          {
            q: 'What are React keys and why are they important?',
            a: 'Keys are special props that help React identify which items in a list have changed, been added, or removed. They should be unique among siblings. React uses keys during reconciliation to efficiently update the DOM. Using array index as a key is an anti-pattern for dynamic lists as it can cause issues when items are reordered or removed.',
            tip: 'Use a unique ID from your data as the key, not the array index.',
          },
          {
            q: 'What is the difference between a class component and a functional component in React?',
            a: 'Class components use ES6 classes, manage state with this.state/this.setState, and use lifecycle methods like componentDidMount. Functional components are plain JavaScript functions that use Hooks (useState, useEffect) to manage state and side effects. Since React 16.8, functional components with Hooks are the standard — they are shorter, easier to test, and avoid the confusion around "this" binding.',
            tip: 'Mention that Hooks were introduced specifically to let functional components do everything class components could.',
          },
          {
            q: 'What is React reconciliation and the diffing algorithm?',
            a: 'Reconciliation is the process React uses to update the DOM efficiently when state changes. It compares (diffs) the new Virtual DOM tree against the previous one using heuristics: elements of different types are torn down and rebuilt, elements of the same type are updated in place by comparing their attributes, and list items are matched by their key prop rather than position.',
            tip: 'This is why keys matter so much for lists — without stable keys, React may unnecessarily re-render or lose component state.',
          },
          {
            q: 'What are custom hooks and why would you create one?',
            a: 'A custom hook is a JavaScript function whose name starts with "use" and that can call other hooks inside it. It lets you extract and reuse stateful logic across multiple components without duplicating code — for example useFetch(url) to handle data fetching, loading, and error state in one reusable place. Custom hooks follow the same rules as built-in hooks (only call at the top level, only from React functions).',
            tip: 'Give a concrete example: a useLocalStorage(key, defaultValue) hook that syncs state with localStorage.',
          },
          {
            q: 'How does two-way data binding work in Vue or Angular compared to React?',
            a: 'Vue (v-model) and Angular ([(ngModel)]) support two-way binding out of the box — changing the input automatically updates the bound data and vice versa. React deliberately uses one-way data flow: state flows down as props, and changes flow up via callback functions (onChange handlers that call setState). This makes React\'s data flow more explicit and predictable, at the cost of slightly more boilerplate for form handling.',
            tip: 'Be ready to explain WHY React chose one-way binding — predictability and easier debugging in large apps.',
          },
          {
            q: 'What is server-side rendering (SSR) in the context of frameworks like Next.js, and why use it with React?',
            a: 'By default, React apps are rendered client-side — the browser downloads a mostly-empty HTML page and JavaScript builds the UI. SSR renders the initial HTML on the server per-request and sends a fully-populated page to the browser, which improves first paint time and SEO since search engine crawlers see real content immediately. Next.js adds SSR (and SSG/ISR) on top of React without needing to build that infrastructure yourself.',
            tip: 'Mention hydration — the process where React "attaches" its event listeners to the server-rendered HTML on the client.',
          },
        ],
      },
      {
        title: 'Performance & Best Practices',
        icon: '🚀',
        questions: [
          {
            q: 'What techniques do you use to optimize web performance?',
            a: 'Key techniques include: lazy loading images and components, code splitting with dynamic imports, minifying CSS/JS, using CDN for static assets, caching with service workers, reducing HTTP requests, using WebP image format, deferring non-critical scripts, and optimizing Core Web Vitals (LCP, FID, CLS).',
            tip: 'Mention Lighthouse as a tool to measure performance.',
          },
          {
            q: 'What is code splitting and why is it important?',
            a: 'Code splitting breaks a large JavaScript bundle into smaller chunks that are loaded on demand rather than all at once. This reduces initial load time because the browser only downloads the code needed for the current page. In React, it is done with React.lazy() and Suspense or dynamic import().',
            tip: 'Mention route-based splitting as the most common use case.',
          },
          {
            q: 'What are Web Vitals and why do they matter?',
            a: 'Web Vitals are Google\'s metrics for user experience: LCP (Largest Contentful Paint) measures loading, FID (First Input Delay) measures interactivity, and CLS (Cumulative Layout Shift) measures visual stability. They directly affect SEO rankings and user satisfaction.',
            tip: 'Good scores: LCP < 2.5s, FID < 100ms, CLS < 0.1.',
          },
          {
            q: 'What is browser caching and how does it improve performance?',
            a: 'Browser caching stores copies of web assets (images, CSS, JS) locally so they do not need to be re-downloaded on subsequent visits. It is controlled via HTTP headers like Cache-Control, Expires, and ETag. Proper caching can dramatically reduce load times and server bandwidth for returning visitors.',
            tip: 'Mention cache busting — adding a hash to filenames so new versions are always fetched.',
          },
          {
            q: 'What is tree shaking and how does it reduce bundle size?',
            a: 'Tree shaking is a build-time optimization (used by bundlers like Webpack, Rollup, and Vite) that removes unused exports from the final JavaScript bundle. It relies on ES module static import/export syntax to statically analyze which code is actually used, then strips out dead code. This is why libraries recommend named imports (import { debounce } from "lodash-es") over importing the whole library.',
            tip: 'Tree shaking requires ES modules — CommonJS (require/module.exports) is dynamic and cannot be reliably tree-shaken.',
          },
          {
            q: 'How do you make images and media performant on the web?',
            a: 'Use modern formats like WebP or AVIF for smaller file sizes, serve responsive images with srcset and sizes so the browser picks the right resolution, lazy-load offscreen images with loading="lazy", compress images before upload, and specify width/height attributes to prevent layout shift (CLS) while the image loads.',
            tip: 'Mention that missing width/height on <img> is one of the most common causes of poor CLS scores.',
          },
          {
            q: 'What is the difference between preload, prefetch, and preconnect?',
            a: '<link rel="preload"> tells the browser to fetch a critical resource (font, hero image) immediately, at high priority, because it will definitely be needed soon. <link rel="prefetch"> hints the browser to fetch a resource that might be needed for the NEXT navigation, at low priority. <link rel="preconnect"> establishes an early connection (DNS + TLS handshake) to a third-party origin before a request is actually made, reducing latency.',
            tip: 'Overusing preload can hurt performance by competing for bandwidth with genuinely critical resources — use it sparingly.',
          },
          {
            q: 'How would you debug a memory leak in a JavaScript web app?',
            a: 'Use the browser DevTools Memory tab: take heap snapshots before and after an action, then compare them to see which objects keep growing. Common causes include: forgotten setInterval/setTimeout that are never cleared, event listeners added but never removed, closures holding references to large objects or detached DOM nodes, and global variables accumulating data. In React specifically, always clean up subscriptions and timers in useEffect\'s cleanup function.',
            tip: 'Detached DOM nodes (removed from the page but still referenced in JS) are one of the most common leak sources — mention this specifically.',
          },
          {
            q: 'What accessibility (a11y) best practices do you follow when building UI?',
            a: 'Use semantic HTML elements instead of divs for everything, ensure sufficient color contrast, provide alt text for meaningful images, make all interactive elements keyboard-navigable (tab order, focus states), use ARIA attributes only when semantic HTML is not enough, label form inputs properly, and test with a screen reader occasionally. Accessibility also tends to improve SEO and general usability.',
            tip: 'Mention automated tools like Lighthouse, axe DevTools, or WAVE for a quick accessibility audit.',
          },
        ],
      },
    ],
  },

  'Backend Developer': {
    color: '#0891b2',
    bg: '#ecfeff',
    icon: '⚙️',
    sections: [
      {
        title: 'PHP / Node / Python',
        icon: '🐘',
        questions: [
          {
            q: 'What is the difference between synchronous and asynchronous programming?',
            a: 'Synchronous programming executes tasks one at a time — each task must complete before the next starts. Asynchronous programming allows tasks to run independently — while waiting for one task (like a DB query), the program can continue executing other tasks. Node.js uses async I/O with callbacks, Promises, and async/await.',
            tip: 'Use a real-world analogy: sync = waiting in a queue, async = taking a ticket and being called.',
          },
          {
            q: 'What is the difference between SQL and NoSQL databases?',
            a: 'SQL databases (MySQL, PostgreSQL) store data in structured tables with a fixed schema and use SQL for queries. They are ideal for relational data with complex joins. NoSQL databases (MongoDB, Redis) store data in flexible formats (documents, key-value, graphs). They are ideal for unstructured data, high scalability, and fast reads.',
            tip: 'Mention ACID (SQL) vs BASE (NoSQL) properties.',
          },
          {
            q: 'What are PHP traits and why are they used?',
            a: 'Traits are a mechanism for code reuse in PHP. Since PHP does not support multiple inheritance, traits allow a class to include methods from multiple sources. A trait is like a partial class — it cannot be instantiated on its own. Use traits when multiple unrelated classes need to share the same methods.',
            tip: 'Laravel uses traits extensively e.g. HasApiTokens, Notifiable.',
          },
          {
            q: 'What is ORM and what are its advantages?',
            a: 'ORM (Object-Relational Mapping) maps database tables to classes and rows to objects, allowing developers to interact with the database using code instead of SQL. Advantages include: cleaner code, database portability, built-in protection against SQL injection, and easier relationships. Laravel uses Eloquent ORM.',
            tip: 'Mention both advantages AND a disadvantage: N+1 query problem.',
          },
          {
            q: 'Explain the MVC architecture pattern.',
            a: 'MVC stands for Model-View-Controller. Model handles data and business logic (database interaction). View handles the presentation layer (what the user sees). Controller handles user input, calls the Model, and returns the appropriate View. It separates concerns, making code more organized and maintainable.',
            tip: 'In Laravel: Models are in app/Models, Controllers in app/Http/Controllers, Views in resources/views.',
          },
          {
            q: 'What is the difference between GET and POST HTTP methods?',
            a: 'GET requests data from the server — parameters are sent in the URL query string, it is idempotent (multiple identical requests have the same effect), bookmarkable, and cached by browsers. POST sends data to the server in the request body — used for creating/updating data, not cached, not bookmarkable, and can send large amounts of data.',
            tip: 'Also know PUT (replace full resource), PATCH (partial update), DELETE (remove).',
          },
          {
            q: 'What is Composer and why is it used in PHP?',
            a: 'Composer is a dependency manager for PHP. It allows you to declare the libraries your project depends on and installs/updates them for you. Dependencies are listed in composer.json and installed in the vendor/ folder. Composer also handles autoloading so you can use classes without manual require statements.',
            tip: 'The most important commands: composer install, composer update, composer require package/name.',
          },
          {
            q: 'What is middleware in Laravel?',
            a: 'Middleware in Laravel is a layer that filters HTTP requests entering your application. It runs before and/or after the request reaches the controller. Common uses include: authentication (auth middleware), authorization, logging, CORS handling, rate limiting, and input validation. Middleware is registered in bootstrap/app.php and applied to routes.',
            tip: 'Laravel built-in middleware: auth, throttle, verified. You can create custom middleware with php artisan make:middleware.',
          },
          {
            q: 'What is the difference between == and === in PHP?',
            a: '== is the loose comparison operator — it compares values after type juggling (e.g. "1" == 1 is true, 0 == false is true). === is the strict comparison operator — it compares both value AND type (e.g. "1" === 1 is false). In PHP, type juggling can cause unexpected bugs, so always prefer === for comparisons.',
            tip: 'PHP\'s type juggling is famous for tricky bugs — 0 == "abc" is true in PHP!',
          },
          {
            q: 'What is the N+1 query problem and how do you fix it in Laravel?',
            a: 'The N+1 problem occurs when you fetch N records and then make 1 additional query per record. Example: fetching 10 posts and then querying the author for each = 11 queries total. In Laravel, fix it with eager loading using with(): Post::with("author")->get() — this makes 2 queries total regardless of record count.',
            tip: 'Use Laravel Debugbar to detect N+1 problems — it shows all queries per request.',
          },
          {
            q: 'What are Laravel service providers and how do they work?',
            a: 'Service providers are the central place where Laravel applications are bootstrapped — they bind classes into the service container (register()) and run setup logic after all providers are registered (boot()). Every core Laravel feature (routing, database, queues) is bootstrapped through a service provider. Custom providers let you bind your own services, register event listeners, or publish config files.',
            tip: 'Mention that providers are listed in bootstrap/providers.php (Laravel 11+) or config/app.php in older versions.',
          },
          {
            q: 'What is dependency injection and how does Laravel\'s service container use it?',
            a: 'Dependency injection is a pattern where a class receives its dependencies from the outside rather than creating them itself — this improves testability and decoupling. Laravel\'s service container automatically resolves and injects dependencies via type-hinting in constructors or controller methods. For example, type-hinting GeminiService in a controller constructor causes Laravel to automatically instantiate and inject it.',
            tip: 'This is exactly what happens in this project\'s QuestionController — GeminiService is injected via the constructor.',
          },
          {
            q: 'What is the event loop in Node.js and how does it differ from PHP\'s request model?',
            a: 'Node.js is single-threaded and non-blocking — the event loop lets it handle many concurrent connections by offloading I/O operations (file reads, DB queries, network calls) and processing their callbacks when ready, without blocking other requests. PHP (in traditional setups) is process/thread-per-request — each request gets its own PHP process that blocks while waiting on I/O, but concurrency is handled by the web server (e.g. PHP-FPM) spinning up multiple processes.',
            tip: 'This is why Node.js excels at I/O-heavy apps (chat, streaming) while PHP\'s model is simpler to reason about per-request.',
          },
          {
            q: 'What is GIL (Global Interpreter Lock) in Python and how does it affect concurrency?',
            a: 'The GIL is a mutex in CPython that allows only one thread to execute Python bytecode at a time, even on multi-core machines. This means threading does not give true parallelism for CPU-bound Python code. For CPU-bound work, use multiprocessing (separate processes, each with its own GIL) instead of threading; for I/O-bound work (network/file calls), threading still helps since the GIL is released during I/O waits.',
            tip: 'Mention async/await (asyncio) as Python\'s modern approach to I/O-bound concurrency without needing multiple threads.',
          },
          {
            q: 'What is Laravel Queue and when would you use it?',
            a: 'Queues let you defer time-consuming tasks (sending emails, processing images, calling external APIs like Gemini) to run in the background instead of making the user wait during the request/response cycle. You dispatch a Job to a queue (database, Redis, SQS), and a separate queue worker process picks it up and executes it asynchronously. This keeps API responses fast.',
            tip: 'A great answer here: mention that this project\'s Gemini API calls could be queued so submitAnswer() responds instantly and evaluation happens in the background.',
          },
        ],
      },
      {
        title: 'Database & SQL',
        icon: '🗄️',
        questions: [
          {
            q: 'What is the difference between INNER JOIN, LEFT JOIN, and RIGHT JOIN?',
            a: 'INNER JOIN returns only rows where there is a match in both tables. LEFT JOIN returns all rows from the left table and matching rows from the right (unmatched right rows are NULL). RIGHT JOIN returns all rows from the right table and matching rows from the left (unmatched left rows are NULL).',
            tip: 'Draw a Venn diagram in your head — INNER = intersection, LEFT = all of left circle.',
          },
          {
            q: 'What is database indexing and why is it important?',
            a: 'An index is a data structure that speeds up data retrieval on a table column. Without an index, the database scans every row (full table scan). With an index, it uses a B-tree or hash structure to find data in O(log n) time. The trade-off is that indexes slow down INSERT/UPDATE/DELETE and use extra storage.',
            tip: 'Index columns used in WHERE, JOIN, and ORDER BY clauses.',
          },
          {
            q: 'What are ACID properties in database transactions?',
            a: 'ACID stands for: Atomicity (a transaction is all-or-nothing — either fully completes or fully rolls back), Consistency (data must be valid before and after a transaction), Isolation (concurrent transactions do not interfere with each other), Durability (committed data persists even after system failure).',
            tip: 'Real example: bank transfer — debit one account and credit another must be atomic.',
          },
          {
            q: 'What is database normalization?',
            a: 'Normalization is the process of organizing a database to reduce redundancy and improve data integrity. The main normal forms are: 1NF (atomic values, no repeating groups), 2NF (no partial dependencies), 3NF (no transitive dependencies). Normalization reduces duplication but may require more JOINs.',
            tip: 'Mention that sometimes denormalization is done intentionally for performance.',
          },
          {
            q: 'What is the difference between WHERE and HAVING in SQL?',
            a: 'WHERE filters rows before grouping — it cannot use aggregate functions. HAVING filters groups after the GROUP BY clause — it can use aggregate functions like COUNT(), SUM(), AVG(). Example: WHERE name = "Alice" filters individual rows. HAVING COUNT(*) > 5 filters groups that have more than 5 rows.',
            tip: 'Simple rule: WHERE before GROUP BY, HAVING after GROUP BY.',
          },
          {
            q: 'What is a stored procedure?',
            a: 'A stored procedure is a precompiled set of SQL statements stored in the database that can be executed by calling its name. Advantages: reusability, better performance (precompiled), security (users can execute without knowing the underlying tables), and reduced network traffic. Disadvantages: harder to debug and version control.',
            tip: 'Contrast with functions — stored procedures can have multiple result sets and output parameters.',
          },
          {
            q: 'What are database triggers?',
            a: 'A trigger is a stored procedure that automatically executes in response to specific events on a table — INSERT, UPDATE, or DELETE. They can run BEFORE or AFTER the event. Uses include: audit logging, enforcing business rules, automatically updating related records, and data validation. However, they can make debugging harder as they run invisibly.',
            tip: 'Triggers fire automatically — they cannot be called manually like stored procedures.',
          },
          {
            q: 'What is the difference between a primary key and a foreign key?',
            a: 'A primary key uniquely identifies each row in a table — it cannot be NULL and must be unique. A foreign key is a column (or set of columns) in one table that references the primary key of another table, enforcing referential integrity — you cannot insert a row referencing a parent row that does not exist, and (depending on the ON DELETE rule) deleting a parent can cascade, restrict, or set null on children.',
            tip: 'In this project, questions.session_id is a foreign key referencing interview_sessions.id with ON DELETE CASCADE.',
          },
          {
            q: 'What is a database transaction and how do you use one in Laravel?',
            a: 'A transaction groups multiple database operations so they either all succeed or all fail together, preventing partial/inconsistent updates. In Laravel, wrap operations in DB::transaction(function () { ... }) — if an exception is thrown inside, all changes are automatically rolled back; otherwise they are committed together.',
            tip: 'A good example: updating a session\'s total_score and inserting a new question record together — if one fails, both should roll back.',
          },
          {
            q: 'What is database sharding and when would you need it?',
            a: 'Sharding splits a large database horizontally across multiple servers, with each shard holding a subset of the data (e.g. users A-M on one server, N-Z on another). It is used when a single database server can no longer handle the read/write load or data volume of a growing application. It adds significant complexity — cross-shard queries and joins become harder — so it is usually a last resort after vertical scaling, replication, and caching.',
            tip: 'For most college/portfolio projects a single database is fine — mention sharding as something you understand conceptually for scale, not something you\'ve needed yet.',
          },
          {
            q: 'What is the difference between a clustered and non-clustered index?',
            a: 'A clustered index determines the physical order in which data is stored on disk — a table can have only one (usually the primary key). A non-clustered index is a separate structure that stores pointers back to the actual data rows — a table can have many. Clustered indexes are faster for range queries on the indexed column; non-clustered indexes add flexibility for querying other columns without reordering the table.',
            tip: 'MySQL InnoDB automatically uses the primary key as the clustered index.',
          },
        ],
      },
      {
        title: 'APIs & REST',
        icon: '🔌',
        questions: [
          {
            q: 'What are the key principles of RESTful API design?',
            a: 'REST principles include: Stateless (each request contains all info needed, no server-side session), Client-Server separation, Uniform Interface (consistent URL structure and HTTP methods), Resource-based URLs (nouns not verbs e.g. /users not /getUsers), use proper HTTP methods (GET, POST, PUT, PATCH, DELETE), and return appropriate HTTP status codes.',
            tip: 'Memorize status codes: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Server Error.',
          },
          {
            q: 'What is the difference between PUT and PATCH?',
            a: 'PUT replaces the entire resource with the new data sent in the request — if fields are missing they are set to null. PATCH partially updates a resource — only the fields sent in the request are updated, other fields remain unchanged. Use PATCH for partial updates and PUT for full replacements.',
            tip: 'In Laravel APIs, PATCH is more commonly used for update endpoints.',
          },
          {
            q: 'What is JWT and how does it work?',
            a: 'JWT (JSON Web Token) is a compact, self-contained token used for authentication. It consists of three parts: Header (algorithm used), Payload (user data/claims), and Signature (verifies the token was not tampered with). The server creates and signs the token on login; the client sends it in the Authorization header on every request.',
            tip: 'Contrast with Laravel Sanctum which uses database-stored tokens.',
          },
          {
            q: 'What is the difference between authentication and authorization?',
            a: 'Authentication verifies WHO you are — confirming your identity through login credentials, tokens, or biometrics. Authorization determines WHAT you can do — checking your permissions after identity is confirmed. Example: logging in is authentication. Being allowed to access admin pages is authorization.',
            tip: 'Simple memory trick: AuthentiCATION = Confirming identity. AuthoriZATION = Access control.',
          },
          {
            q: 'What is CORS and why does it matter?',
            a: 'CORS (Cross-Origin Resource Sharing) is a browser security mechanism that restricts web pages from making requests to a different domain than the one that served the page. When a frontend on localhost:5173 calls an API on localhost:8000, the browser blocks it unless the server sends the correct CORS headers (Access-Control-Allow-Origin). In Laravel, CORS is configured in config/cors.php.',
            tip: 'CORS errors only appear in browsers — tools like Postman are not affected.',
          },
          {
            q: 'How do you version an API and why is it important?',
            a: 'API versioning allows you to change or improve an API without breaking existing clients. Common approaches: URI versioning (/api/v1/users), header versioning (Accept: application/vnd.api.v2+json), or query parameter versioning (?version=2). URI versioning is the simplest and most common. It matters because mobile apps or third-party integrations built against v1 should keep working even after you release v2.',
            tip: 'Mention that this project\'s routes currently sit under /api without a version prefix — a good improvement to suggest.',
          },
          {
            q: 'What is API rate limiting and how do you implement it in Laravel?',
            a: 'Rate limiting restricts how many requests a client can make in a given time window, protecting the API from abuse and controlling costs (especially important when an endpoint calls a paid external API like Gemini). Laravel provides the throttle middleware out of the box — e.g. Route::middleware("throttle:60,1") allows 60 requests per minute per user/IP, returning a 429 Too Many Requests response when exceeded.',
            tip: 'Good real-world tie-in: rate limiting the /interview/submit endpoint would protect against runaway Gemini API costs.',
          },
          {
            q: 'What is idempotency in the context of REST APIs?',
            a: 'An idempotent operation produces the same result no matter how many times it is performed. GET, PUT, and DELETE are expected to be idempotent — calling DELETE /users/5 once or five times leaves the same end state (user 5 is gone). POST is generally NOT idempotent — calling it multiple times typically creates multiple resources. This matters for safely retrying failed requests over an unreliable network.',
            tip: 'A common follow-up: "how would you make a POST endpoint idempotent?" — Answer: use a client-generated idempotency key.',
          },
          {
            q: 'How do you handle API error responses consistently?',
            a: 'Return a consistent JSON structure for errors across all endpoints — typically including a message, an error code, and (for validation) field-specific errors, alongside the correct HTTP status code (400 for bad input, 401 unauthenticated, 403 forbidden, 404 not found, 422 validation error, 500 server error). Laravel\'s form request validation automatically returns a structured 422 response with field errors, which frontend code can map directly to form fields.',
            tip: 'Consistency matters more than the exact shape — pick a format and use it everywhere so frontend error handling stays simple.',
          },
        ],
      },
      {
        title: 'Security & Performance',
        icon: '🔒',
        questions: [
          {
            q: 'What are the most common web security vulnerabilities?',
            a: 'The OWASP Top 10 includes: SQL Injection (use prepared statements/ORM), XSS/Cross-Site Scripting (sanitize and escape output), CSRF (use CSRF tokens), Broken Authentication (use strong password hashing, token expiry), Sensitive Data Exposure (use HTTPS, encrypt sensitive data), and Insecure Direct Object References (validate user permissions).',
            tip: 'Know how Laravel protects against each: Eloquent prevents SQLi, Blade escapes output, Sanctum handles auth.',
          },
          {
            q: 'What is caching and what are common caching strategies?',
            a: 'Caching stores frequently accessed data in fast storage (memory) to reduce database load. Common strategies: Cache-aside (app checks cache first, loads from DB on miss), Write-through (write to cache and DB simultaneously), Write-behind (write to cache first, DB later). Redis and Memcached are popular caching solutions.',
            tip: 'Mention Laravel\'s Cache facade and cache drivers.',
          },
          {
            q: 'What is SQL injection and how does an ORM like Eloquent prevent it?',
            a: 'SQL injection happens when untrusted user input is concatenated directly into a raw SQL query, allowing an attacker to alter the query\'s meaning (e.g. entering \' OR \'1\'=\'1 in a login field). Eloquent (and query builder methods with parameter bindings) automatically escapes and parameterizes values instead of concatenating strings, so user input is always treated as data, never as executable SQL — as long as you avoid raw, unparameterized queries.',
            tip: 'If you must use DB::raw() or whereRaw(), still use parameter bindings (?) rather than string interpolation.',
          },
          {
            q: 'How should passwords be stored securely?',
            a: 'Never store plain-text passwords. Use a slow, salted hashing algorithm designed for passwords — bcrypt or Argon2, both supported natively by Laravel\'s Hash facade (Hash::make() / Hash::check()). Salting (built into bcrypt automatically) ensures identical passwords produce different hashes, preventing rainbow-table attacks. Never use fast general-purpose hashes like MD5 or SHA-256 alone for passwords — they are too fast, making brute-forcing feasible.',
            tip: 'This project\'s seeded admin password already uses a bcrypt hash ($2y$12$...) — good example to point to.',
          },
          {
            q: 'What is rate limiting used for from a security perspective (beyond just cost control)?',
            a: 'Beyond protecting against abuse of paid APIs, rate limiting defends against brute-force login attempts, credential stuffing, and denial-of-service style abuse. By capping how many requests a single IP or user can make in a time window, an attacker trying thousands of password guesses per second is slowed down dramatically, buying time for other defenses (account lockouts, alerts) to kick in.',
            tip: 'Mention combining rate limiting with account lockout after N failed login attempts for defense in depth.',
          },
          {
            q: 'What is mass assignment vulnerability and how does Laravel protect against it?',
            a: 'Mass assignment happens when a model is created/updated directly from all incoming request data (e.g. User::create($request->all())), allowing an attacker to inject unexpected fields like is_admin=1 if the form doesn\'t explicitly restrict them. Laravel protects against this via $fillable (an explicit whitelist of assignable fields) or $guarded (a blacklist) on the model — only fields in $fillable can be mass-assigned.',
            tip: 'Always prefer $fillable (whitelist) over $guarded (blacklist) — whitelisting is safer by default when new columns get added later.',
          },
          {
            q: 'What is environment configuration security — why should .env never be committed to git?',
            a: 'The .env file holds sensitive secrets: database credentials, API keys (like this project\'s GEMINI_API_KEY), and app encryption keys. If committed to a public or shared repository, anyone with access can extract those secrets and abuse them — e.g. run up API bills or access the production database. Laravel ships with .env in .gitignore by default; instead, commit a .env.example with placeholder values and configure real secrets per-environment.',
            tip: 'If a key ever does leak into git history, rotating/regenerating the key is not optional — removing it from the file isn\'t enough since it stays in git history.',
          },
        ],
      },
    ],
  },

  'Fullstack Developer': {
    color: '#7c3aed',
    bg: '#f5f3ff',
    icon: '🔗',
    sections: [
      {
        title: 'Frontend Skills',
        icon: '🖥️',
        questions: [
          {
            q: 'How do you manage state in a large frontend application?',
            a: 'For small apps, React\'s useState and useContext are sufficient. For large apps, dedicated state management solutions like Redux Toolkit, Zustand, or Jotai are preferred. Key principles: keep state as local as possible, lift state up when shared between siblings, use context for global data like auth/theme, use server state libraries like React Query for API data.',
            tip: 'Mention the difference between UI state, server state, and URL state.',
          },
          {
            q: 'What is the difference between SSR, SSG, and CSR?',
            a: 'CSR (Client-Side Rendering): HTML is rendered in the browser using JavaScript — fast after initial load but slow first paint. SSR (Server-Side Rendering): HTML is rendered on the server per request — great for SEO and fast first paint. SSG (Static Site Generation): HTML is pre-rendered at build time — fastest performance, ideal for content that rarely changes.',
            tip: 'Next.js supports all three — mention it as a fullstack framework.',
          },
          {
            q: 'How do you handle authentication state across a frontend and backend?',
            a: 'The backend issues a token (JWT or a Sanctum API token) on successful login. The frontend stores it (in memory/context is safest; localStorage is common but vulnerable to XSS) and attaches it to every subsequent request via the Authorization header. A React Context (like this project\'s AuthContext) typically wraps the app to expose the current user and login/logout functions to any component that needs them, and an axios interceptor automatically attaches the token to outgoing requests.',
            tip: 'Mention token expiry and refresh — what happens when a token expires mid-session.',
          },
          {
            q: 'How do you keep frontend and backend validation in sync?',
            a: 'Client-side validation gives instant feedback and improves UX (e.g. disabling a submit button until required fields are filled), but it can be bypassed, so server-side validation is mandatory for security and data integrity. Best practice: validate on both sides — frontend for UX, backend (Laravel Form Requests) as the actual source of truth — and keep the rules conceptually aligned (e.g. same min/max lengths) even though the code lives in two places.',
            tip: 'Never trust the frontend alone — a user can call your API directly with Postman, bypassing all frontend checks.',
          },
          {
            q: 'What is a REST API contract and why does it matter for fullstack teams?',
            a: 'An API contract defines the exact shape of requests and responses — endpoints, required fields, data types, status codes — agreed upon before/during development. It lets frontend and backend developers work in parallel: frontend can build against a mock or documented contract while backend implements it, then integrate with fewer surprises. Tools like OpenAPI/Swagger, Postman collections, or even a shared markdown doc help formalize this.',
            tip: 'For a solo or small-team project, a simple shared doc listing each endpoint\'s request/response shape (like this project\'s routes/api.php mirrored with example payloads) is enough.',
          },
          {
            q: 'How do you manage environment-specific configuration across frontend and backend (dev, staging, production)?',
            a: 'Backend: use .env files per environment with Laravel\'s config() and env() helpers, never hardcoding values like DB credentials or API keys. Frontend: use Vite\'s import.meta.env with .env files (e.g. VITE_API_URL) so the same codebase points to localhost in dev and the real domain in production. Both should be excluded from version control and injected via environment variables at deploy time (CI/CD, hosting provider dashboard).',
            tip: 'This project\'s frontend api/axios.js should read the base URL from an environment variable instead of hardcoding localhost.',
          },
        ],
      },
      {
        title: 'Backend Skills',
        icon: '⚙️',
        questions: [
          {
            q: 'What is the N+1 query problem and how do you solve it?',
            a: 'The N+1 problem occurs when fetching a list of N records and then making 1 additional query per record (e.g. fetching all posts and then querying the author for each post). This results in N+1 database queries. The solution is eager loading — in Laravel use with() to load relationships in a single JOIN query.',
            tip: 'Very common Laravel interview question. Show before/after code.',
          },
          {
            q: 'What is middleware and how is it used?',
            a: 'Middleware is code that runs between receiving a request and sending a response. It is used for: authentication (check if user is logged in), authorization (check permissions), logging, rate limiting, CORS handling, and input validation. In Laravel, middleware is registered in Kernel.php and applied to routes.',
            tip: 'Laravel examples: auth, admin, throttle, verified middleware.',
          },
          {
            q: 'How do you structure a Laravel backend to keep controllers thin?',
            a: 'Move business logic out of controllers into dedicated classes: Service classes (like this project\'s GeminiService) for external API calls and complex logic, Form Requests for validation, Resource classes for shaping API responses, and Repository/Query classes for complex database queries. The controller\'s job becomes orchestration — receive the request, call the right service, return a response — making code easier to test and reuse.',
            tip: 'Point directly at this project as an example: GeminiService already separates AI logic out of QuestionController.',
          },
          {
            q: 'How do you handle long-running or expensive operations (like calling an external AI API) without blocking the user?',
            a: 'Use a queue: dispatch a Job that performs the expensive work (e.g. calling the Gemini API) in the background via a queue worker, and immediately respond to the frontend (e.g. "processing" status). The frontend can then poll an endpoint or use websockets/broadcasting to know when the result is ready. This prevents slow third-party APIs from making your own API feel slow or timing out.',
            tip: 'A real improvement for this project: queue the Gemini evaluateAnswer() call instead of making the user wait synchronously for two AI calls per answer.',
          },
          {
            q: 'What is the repository pattern and is it worth using with Eloquent?',
            a: 'The repository pattern adds an abstraction layer between your business logic and the data access layer (Eloquent), so controllers/services call a repository interface instead of Eloquent models directly. Proponents say it decouples business logic from a specific ORM and simplifies testing (mock the repository). Critics argue Eloquent is already a repository/ORM combo and adding another layer is often unnecessary overhead for small-to-medium apps. Know both sides — it is a common backend debate.',
            tip: 'Safe answer: "For small-to-medium apps I lean on Eloquent directly; for large apps where the data layer might change, a repository layer adds valuable decoupling."',
          },
          {
            q: 'How do you design database tables for a feature like this project\'s interview sessions and questions?',
            a: 'Start from the relationships: a user has many interview_sessions (one-to-many), each session has many questions (one-to-many), and each question stores its own evaluation fields (score, feedback) rather than a separate table, since a question\'s evaluation only ever applies to that one question. Foreign keys with ON DELETE CASCADE keep data consistent — deleting a session automatically removes its questions. This avoids orphaned records without needing manual cleanup code.',
            tip: 'This is exactly how this project\'s schema (interview_sessions → questions) is structured — good real example to reference in an interview.',
          },
        ],
      },
      {
        title: 'Database & Architecture',
        icon: '🏗️',
        questions: [
          {
            q: 'What is the difference between monolithic and microservices architecture?',
            a: 'A monolithic application is built as a single unit — all features in one codebase, one deployment. Simple to develop initially but hard to scale specific parts. Microservices split the app into small independent services — each handles one feature, has its own database, and communicates via APIs. More complex but highly scalable.',
            tip: 'For a college project, monolithic is fine — just explain you understand the trade-offs.',
          },
          {
            q: 'What are database migrations and why are they important?',
            a: 'Migrations are version control for your database schema — they describe changes to the database structure in code. This allows team members to sync their local database by running migrations, enables rollbacks, and keeps the schema changes in git history. In Laravel, migrations are in database/migrations.',
            tip: 'Contrast with just importing a SQL dump file — migrations are much more maintainable.',
          },
          {
            q: 'What is the difference between a monolith with a shared database and microservices with a database-per-service?',
            a: 'In a monolith, all features typically share one database, making cross-feature queries and transactions simple (you can JOIN across everything). In microservices, each service ideally owns its own database, which forces services to be truly independent but makes cross-service queries much harder — you often need API calls between services or an eventual-consistency pattern instead of a JOIN.',
            tip: 'A practical answer: "For a project this size, a shared database is the right call — microservices would add complexity without a corresponding benefit."',
          },
          {
            q: 'What is horizontal vs vertical scaling?',
            a: 'Vertical scaling ("scaling up") means adding more resources (CPU, RAM) to a single server — simple but has a hard ceiling and a single point of failure. Horizontal scaling ("scaling out") means adding more servers and distributing load between them (often behind a load balancer) — more resilient and can scale further, but requires the application to be stateless (or use shared session/cache storage) so any server can handle any request.',
            tip: 'Mention that horizontal scaling requires the app to not store session state in server memory — use a shared store like Redis instead.',
          },
          {
            q: 'How would you design the database schema to support the "weak area report" feature in this project?',
            a: 'The interview_sessions table already has a weak_area_report TEXT column to cache a generated report per session. A more scalable design going forward could aggregate scores by section across all of a user\'s sessions (grouping questions by section, averaging scores) to identify a user\'s consistently weak topics over time, not just within one session — which would need a query joining questions to interview_sessions, grouped by section and user_id.',
            tip: 'Good chance to show you understand both the existing schema AND how you would extend it.',
          },
          {
            q: 'What is eventual consistency and where might you encounter it in a fullstack app?',
            a: 'Eventual consistency means that after a write, not all parts of a system reflect that change immediately — but they will, given enough time (e.g. a read-replica database lagging slightly behind the primary, or a background job updating a cached total_score after an answer is submitted). It is a trade-off distributed systems accept in exchange for availability and performance, as opposed to strong consistency where every read immediately reflects the latest write.',
            tip: 'Mention this project\'s total_score update — currently synchronous/strongly-consistent, since it happens in the same request as the answer submission.',
          },
        ],
      },
      {
        title: 'DevOps & Deployment',
        icon: '🚀',
        questions: [
          {
            q: 'What is CI/CD and why is it important?',
            a: 'CI (Continuous Integration) automatically tests and builds code every time a developer pushes changes. CD (Continuous Deployment/Delivery) automatically deploys passing builds to staging or production. This reduces manual errors, catches bugs early, speeds up delivery, and ensures the codebase is always in a deployable state.',
            tip: 'Tools: GitHub Actions, Jenkins, GitLab CI. Hosting: Vercel, Netlify, AWS, DigitalOcean.',
          },
          {
            q: 'What is Docker and how does it help development?',
            a: 'Docker is a platform that packages applications into containers — isolated environments with all their dependencies bundled together. This solves the "works on my machine" problem. Each developer runs the same container. In production, containers ensure consistency between development and production environments.',
            tip: 'Mention docker-compose for running multiple services (app + db + redis) together.',
          },
          {
            q: 'How do you manage secrets (API keys, DB passwords) safely in a deployed application?',
            a: 'Never hardcode secrets in source code or commit .env files to git. Use environment variables injected by the hosting platform (Vercel, Railway, AWS Secrets Manager, DigitalOcean App Platform env settings) so each environment (dev, staging, production) has its own values without ever touching the codebase. Rotate keys periodically and immediately if one is ever accidentally exposed (e.g. committed to git history).',
            tip: 'A concrete, honest example from this project: the GEMINI_API_KEY should be regenerated and injected via the hosting provider\'s environment settings, not left in a committed .env.',
          },
          {
            q: 'What is a reverse proxy and why do production Laravel apps usually sit behind Nginx?',
            a: 'A reverse proxy sits in front of your application server, forwarding client requests to it and returning the response back to the client. Nginx (or Apache) in front of PHP-FPM handles things like serving static assets efficiently, SSL/TLS termination, gzip compression, load balancing across multiple app servers, and buffering slow client connections so PHP-FPM workers are not tied up waiting on slow networks.',
            tip: 'Mention that Laravel\'s built-in "php artisan serve" is for local development only — never use it in production.',
          },
          {
            q: 'What is zero-downtime deployment and how is it achieved?',
            a: 'Zero-downtime deployment updates an application to a new version without any period where users see errors or the site is unavailable. Common techniques: blue-green deployment (run the new version alongside the old, then switch traffic once it\'s healthy), rolling deployments (update servers one at a time behind a load balancer), and running database migrations in a backward-compatible way so old and new code can both run briefly during the switch.',
            tip: 'For Laravel specifically, mention php artisan down/up maintenance mode as the simple (but NOT zero-downtime) fallback approach.',
          },
          {
            q: 'What is the role of environment variables in a CI/CD pipeline?',
            a: 'CI/CD pipelines (GitHub Actions, GitLab CI) need their own environment variables/secrets — for example, a database URL for a test database, or credentials to deploy to production. These are stored securely in the CI platform\'s "secrets" settings (never in the pipeline YAML file itself) and injected into the pipeline at runtime, keeping sensitive values out of version control while still letting automated tests and deployments run.',
            tip: 'Mention GitHub Actions\' "Secrets and variables" settings as a concrete example.',
          },
        ],
      },
    ],
  },

  'HR Round': {
    color: '#ea580c',
    bg: '#fff7ed',
    icon: '👔',
    sections: [
      {
        title: 'Introduction & Background',
        icon: '🙋',
        questions: [
          {
            q: 'Tell me about yourself.',
            a: 'Structure your answer using the Present-Past-Future formula: Start with your current situation (what you are studying/doing now), briefly mention relevant past experience or projects, then explain why you are excited about this role. Keep it to 2-3 minutes and make it relevant to the job. Avoid personal details unrelated to the role.',
            tip: 'Practice this answer out loud — it sets the tone for the whole interview.',
          },
          {
            q: 'Why do you want to work for this company?',
            a: 'Research the company before the interview. Talk about: their mission and values that align with yours, specific products or technologies that excite you, growth opportunities, the company culture or team. Avoid generic answers like "it\'s a good company" — show genuine interest with specific details.',
            tip: 'Show you did your homework — mention something specific from their website or recent news.',
          },
          {
            q: 'What are your strengths?',
            a: 'Choose 2-3 strengths relevant to the role and back each with a specific example. For tech roles: problem-solving ability ("I enjoy debugging complex issues — for example I identified a performance bottleneck that reduced load time by 40%"), attention to detail, quick learner, ability to work independently. Use the STAR method for examples.',
            tip: 'Avoid clichés like "I am a hard worker" without evidence.',
          },
          {
            q: 'Walk me through your resume.',
            a: 'Give a concise, chronological narrative rather than reading the resume line by line. Focus on the story: why you chose your field of study, key projects or internships that shaped your skills, and how each step logically led to applying for this role. Keep it under 3 minutes and connect the dots — interviewers want to understand your journey and motivation, not just a list of dates.',
            tip: 'Practice transitions between points — "That experience is actually what led me to..." keeps it flowing like a story.',
          },
          {
            q: 'What do you know about our company?',
            a: 'Show you researched beyond the homepage: mention their core product/service, industry position, recent news or product launches, company values or mission statement, and ideally something about the team or tech stack you would be working with. Tie it back to why that specifically excites you about this opportunity.',
            tip: 'Check their engineering blog, LinkedIn page, and recent press releases the night before — specific details make you memorable.',
          },
          {
            q: 'Why are you leaving your current job / Why did you leave your last position?',
            a: 'Stay positive and forward-looking — never badmouth a previous employer or manager. Frame it around growth: "I am looking for opportunities to grow in [specific area]," or "I want to work with [specific technology/team size/industry] that better matches where I want to take my career." If the reason was negative (layoff, toxic environment), keep the explanation brief and factual, then pivot quickly to what you are looking for next.',
            tip: 'Even if the last job was genuinely bad, the interviewer is listening for professionalism and self-control, not the details.',
          },
        ],
      },
      {
        title: 'Communication Skills',
        icon: '💬',
        questions: [
          {
            q: 'Describe a time you had to explain a complex topic to a non-technical person.',
            a: 'Use the STAR method: Situation (describe the context), Task (what needed to be explained), Action (how you simplified it — analogies, visuals, avoiding jargon, checking understanding), Result (they understood and it led to a positive outcome). Show empathy and patience in your answer.',
            tip: 'STAR = Situation, Task, Action, Result — use this structure for all behavioral questions.',
          },
          {
            q: 'How do you handle disagreements with a colleague?',
            a: 'Show maturity and professionalism: first listen actively to understand their perspective, then calmly express your view with reasons and data, focus on the problem not the person, be open to compromise, and if needed escalate to a manager as a last resort. Give a real example where you resolved a conflict constructively.',
            tip: 'Never say you never have disagreements — that is not believable.',
          },
          {
            q: 'Describe a time you received critical feedback. How did you handle it?',
            a: 'Use STAR method. Show that you: listened without becoming defensive, asked clarifying questions to fully understand the feedback, thanked the person for taking the time, reflected on it objectively, made a specific plan to improve, and followed through. Show growth mindset — you see feedback as an opportunity not an attack.',
            tip: 'Pick an example where the feedback genuinely helped you improve.',
          },
          {
            q: 'How do you communicate project updates to your team or manager?',
            a: 'I believe in proactive and transparent communication. I provide regular updates through agreed channels (team meetings, Slack, email), highlight progress against milestones, flag blockers or risks early before they become problems, use clear and concise language avoiding jargon, and adapt my communication style to the audience — more technical with peers, higher-level with managers.',
            tip: 'Mention specific tools: Jira, Trello, Slack, email, or standups.',
          },
          {
            q: 'Describe a time you had to give difficult or negative feedback to someone.',
            a: 'Use STAR. Show that you: chose a private setting rather than public criticism, led with specific observable behavior rather than personality judgments ("the pull request had no tests" not "you\'re careless"), balanced it with something they did well, focused on the impact and a constructive path forward, and followed up later to check on progress. Show empathy alongside honesty.',
            tip: 'The "sandwich method" (positive-constructive-positive) is a safe structure to mention if you don\'t have a strong example.',
          },
          {
            q: 'How do you communicate with someone who has a very different communication style than you?',
            a: 'Show adaptability: I first try to observe and understand their preferred style (some people want detail upfront, others want the bottom line first), then adjust my own delivery accordingly — more data-driven with analytical colleagues, more concise and outcome-focused with time-pressed managers. I also confirm understanding by summarizing back what I heard, especially in cross-functional or remote settings where tone can be misread.',
            tip: 'Mention a specific contrast, e.g. working with both a very technical teammate and a non-technical stakeholder on the same project.',
          },
          {
            q: 'How do you make sure remote or asynchronous communication doesn\'t cause misunderstandings?',
            a: 'Write clearly and completely rather than assuming context — include enough detail that someone can act without needing to ask follow-up questions. Use the right channel for the message (quick Slack message vs a documented decision in a shared doc), over-communicate status on long-running tasks rather than going silent, and default to written summaries after important calls so decisions are recorded and not lost.',
            tip: 'Mention a tool-specific habit, e.g. always writing a short "what I did / what\'s next / any blockers" update at the end of the day.',
          },
        ],
      },
      {
        title: 'Teamwork & Collaboration',
        icon: '🤝',
        questions: [
          {
            q: 'Tell me about a time you worked as part of a team to achieve a goal.',
            a: 'Use STAR: describe a specific project, your role in the team, how you collaborated and communicated (standups, Git, task division), challenges faced and how the team overcame them, and the successful result. Highlight your individual contribution without undermining teammates. Show that you value collaboration.',
            tip: 'College project teams count — use your final year project as an example.',
          },
          {
            q: 'How do you handle a team member who is not contributing?',
            a: 'Show leadership and empathy: first have a private, non-confrontational conversation to understand if they are facing challenges, offer help if possible, clearly communicate expectations, document the issue, and involve the team lead or professor if the situation does not improve. Show you try to resolve it positively before escalating.',
            tip: 'Frame it as wanting the team to succeed, not blaming the individual.',
          },
          {
            q: 'What is your preferred working style — independent or collaborative?',
            a: 'I am comfortable with both and adapt based on what the task requires. For deep focus work like coding and problem solving, I prefer working independently with minimal interruptions. For planning, brainstorming, or solving complex problems that benefit from different perspectives, I enjoy collaboration. The best teams balance both modes.',
            tip: 'Avoid saying only one — show flexibility.',
          },
          {
            q: 'How do you handle tight deadlines and pressure?',
            a: 'I break the work into smaller tasks, prioritize by importance and urgency, communicate the timeline with stakeholders, and focus on delivering the core requirements first before enhancements. I have found that staying calm and systematic under pressure produces better results than rushing. I also ask for help early when I realize I am blocked rather than waiting until the last minute.',
            tip: 'Give a real example from a college project or internship with a specific deadline.',
          },
          {
            q: 'Describe a time you disagreed with a decision made by your team or manager.',
            a: 'Show respectful assertiveness: explain the situation and why you disagreed, describe how you raised your concern professionally with reasoning/data rather than just opinion, and show the outcome — whether the decision was changed, or you understood the reasoning better and committed to it anyway ("disagree and commit"). This demonstrates you can voice concerns without being difficult to work with.',
            tip: 'Ending with "and once the decision was made, I fully supported it" shows maturity even if your original view didn\'t win out.',
          },
          {
            q: 'How would you onboard a new team member joining your project?',
            a: 'I would start with the big picture — what the project does and why it matters — before diving into code. I\'d walk them through the codebase structure, share documentation (README, setup steps), pair with them on their first small task to answer questions in real time, and check in regularly during their first week rather than assuming silence means everything is fine. Good onboarding sets the tone for how included someone feels on a team.',
            tip: 'Mention creating or improving documentation as part of onboarding — it also helps future hires, not just the current one.',
          },
          {
            q: 'Tell me about a time you had to collaborate with someone outside your immediate team (e.g. design, product, another department).',
            a: 'Use STAR. Emphasize translating between different priorities and vocabularies — e.g. explaining a technical constraint to a designer in terms of user impact rather than implementation detail, or negotiating scope with a product manager by explaining trade-offs clearly. Show that you sought to understand their goals, not just push your own perspective.',
            tip: 'Cross-functional collaboration examples stand out because many candidates only talk about collaborating with other developers.',
          },
        ],
      },
      {
        title: 'Problem Solving Mindset',
        icon: '🧠',
        questions: [
          {
            q: 'Describe a difficult problem you faced and how you solved it.',
            a: 'Choose a real technical or project challenge. Structure: what the problem was and why it was difficult, how you broke it down into smaller parts, what resources or people you consulted, what solutions you tried, what the final solution was, and what you learned. Show a systematic approach rather than luck.',
            tip: 'A bug you solved in your project or an exam you struggled with and overcame both work well.',
          },
          {
            q: 'How do you prioritize tasks when you have multiple deadlines?',
            a: 'Explain your approach: list all tasks and deadlines, assess urgency and importance (Eisenhower Matrix), break tasks into smaller steps, communicate early if a deadline is at risk, use tools like to-do lists or project boards, and avoid multitasking. Show self-awareness about your productivity patterns.',
            tip: 'Mention a specific time this skill helped you manage college assignments and a project simultaneously.',
          },
          {
            q: 'Tell me about a time you made a mistake. What did you learn?',
            a: 'Be honest — interviewers respect self-awareness. Use STAR: describe the mistake clearly, explain the impact, what you did immediately to fix it, what you learned, and what you changed to prevent it from happening again. The key is showing accountability, quick action, and growth. Never blame others for your mistake.',
            tip: 'Pick a professional mistake, not a personal one. Show the lesson clearly.',
          },
          {
            q: 'How do you keep up with new technologies and industry trends?',
            a: 'I follow technology blogs and newsletters (Medium, Dev.to, Hashnode), watch tutorials on YouTube and Udemy, participate in developer communities (Stack Overflow, GitHub, Reddit), build small side projects to practice new technologies, and follow industry leaders on LinkedIn and Twitter. I set aside dedicated time weekly for learning.',
            tip: 'Name specific resources you actually use — it shows genuine interest.',
          },
          {
            q: 'Describe a situation where you had to make a decision without all the information you needed.',
            a: 'Use STAR. Show a structured approach: you gathered as much relevant information as time allowed, identified reasonable assumptions and stated them explicitly, weighed the risk of waiting for more data against the cost of delay, made the best call you could, and stayed ready to adjust once more information came in. This shows judgment and comfort with ambiguity rather than paralysis.',
            tip: 'A technical example works well here — e.g. choosing a library or approach before fully knowing all edge cases, then adapting once you learned more.',
          },
          {
            q: 'How do you approach debugging an issue you have never seen before?',
            a: 'I start by reproducing the issue reliably, then narrow down where it occurs — checking logs, adding print/debug statements, or using a debugger to isolate the failing component. I form a hypothesis, test it, and either confirm or rule it out systematically rather than guessing randomly. If stuck, I search documentation, check if others have hit the same issue (Stack Overflow, GitHub issues), and I am not afraid to ask a teammate for a second perspective after a reasonable amount of independent effort.',
            tip: 'Mention a specific debugging tool you actually use — browser DevTools, Laravel\'s dd()/dump(), or Xdebug — for credibility.',
          },
          {
            q: 'Tell me about a time you had to learn a new technology quickly for a project.',
            a: 'Use STAR. Describe the technology and why you needed to learn it fast, your learning approach (official docs first, then small practice projects before touching the real codebase, then targeted tutorials for specific gaps), how you validated your understanding (building a tiny proof-of-concept before integrating), and the outcome. This shows you have a repeatable process for fast learning, not just that you got lucky once.',
            tip: 'If you built this interview simulator project itself using an unfamiliar framework or library, that\'s a genuine, strong example to use.',
          },
        ],
      },
      {
        title: 'Career Goals',
        icon: '🎯',
        questions: [
          {
            q: 'Where do you see yourself in 3 to 5 years?',
            a: 'Show ambition but stay realistic and relevant. For a fresher: "In the next 1-2 years I want to become proficient in [specific tech stack] and contribute meaningfully to production systems. In 3-5 years I see myself taking on more responsibility, possibly leading a small team or specializing in [area]." Align your goals with the company\'s growth.',
            tip: 'Do not say "running my own company" if applying for a full-time role — it raises retention concerns.',
          },
          {
            q: 'Why should we hire you?',
            a: 'This is your 60-second pitch. Combine: what specific skills you bring (mention your project and tech stack), your ability to learn quickly, your enthusiasm for the role, and one thing that makes you unique. End with confidence: "I believe I can add value to your team from day one and I am excited to grow here." Keep it confident but not arrogant.',
            tip: 'Prepare this answer in advance and practice it — it is often the last question.',
          },
          {
            q: 'What are your salary expectations?',
            a: 'Research the market rate for your role and location beforehand. It is fine to give a range: "Based on my research and the role requirements, I am expecting between X and Y. However I am flexible and open to discussion based on the full compensation package." As a fresher, express that learning opportunity is also important to you.',
            tip: 'Never say "anything is fine" — it devalues you. Always give a researched range.',
          },
          {
            q: 'What are your weaknesses?',
            a: 'Be honest but strategic. Choose a genuine weakness that is not critical to the role, and show what you are actively doing to improve. Example: "I sometimes spend too much time perfecting code before moving on. I have been working on this by setting time-boxes for tasks and reminding myself that done is better than perfect in most cases." Avoid fake weaknesses like "I am a perfectionist."',
            tip: 'Pick a real weakness with a genuine improvement plan — interviewers respect self-awareness.',
          },
          {
            q: 'What motivates you?',
            a: 'Connect your answer to the role. For a developer role: "I am motivated by solving challenging technical problems and seeing the direct impact of my work. I enjoy the process of building something from scratch and the satisfaction when users find it useful. I am also motivated by continuous learning — technology evolves fast and I enjoy keeping up with it."',
            tip: 'Make it genuine and specific to tech — avoid generic answers like "money" or "job security".',
          },
          {
            q: 'Do you have any questions for us?',
            a: 'Always have 2-3 questions ready. Good questions to ask: "What does the onboarding process look like for this role?", "What does a typical day look like for someone in this position?", "What are the biggest technical challenges the team is currently facing?", "What opportunities are there for learning and professional growth?" Avoid asking about salary or leave in the first round.',
            tip: 'Asking thoughtful questions shows genuine interest. Not asking any questions suggests you are not interested.',
          },
          {
            q: 'What kind of work environment helps you do your best work?',
            a: 'Be honest but flexible — describe genuine preferences (e.g. "I do my best focused work in the morning and prefer clear priorities with room to ask questions") while showing you can adapt to how the team actually operates. Avoid rigid demands that could be a red flag (e.g. refusing any collaboration or meetings) — the goal is to show self-awareness, not inflexibility.',
            tip: 'Research the company\'s stated culture (remote/hybrid, async-first, fast-paced startup vs structured enterprise) and frame your answer to genuinely fit, not just to please them.',
          },
          {
            q: 'How do you define success in this role?',
            a: 'Connect success to outcomes that matter to both you and the company — e.g. "In the short term, success looks like ramping up quickly and shipping reliable, well-tested code. Longer term, it means growing my technical depth, taking ownership of larger features, and being someone the team trusts with ambiguous problems." Avoid vague answers like "just doing a good job" — be specific.',
            tip: 'If you researched the role\'s responsibilities, mirror 1-2 of them back in your own words — it shows you read the job description carefully.',
          },
          {
            q: 'Is there anything that would make you hesitant to accept an offer from us?',
            a: 'This is a trust-building question, not a trap — answer honestly but tactfully. If you genuinely have no concerns, say so and reaffirm your interest. If you do have a concern (e.g. remote work policy, tech stack, growth path), raise it clearly and frame it as a question you\'d like to understand better rather than a demand. Avoiding the question entirely can seem evasive.',
            tip: 'It is fine to say "Nothing major, but I would love to understand more about [specific thing]" — turning it into a genuine question back to them.',
          },
        ],
      },
    ],
  },
}

export default function StudyGuide() {
  const navigate  = useNavigate()
  const roles     = Object.keys(STUDY_DATA)
  const [selectedRole,    setSelectedRole]    = useState(roles[0])
  const [selectedSection, setSelectedSection] = useState(0)
  const [openQuestions,   setOpenQuestions]   = useState({})
  const [searchTerm,      setSearchTerm]      = useState('')

  const roleData    = STUDY_DATA[selectedRole]
  const sectionData = roleData.sections[selectedSection]

  const toggleQ = (idx) => setOpenQuestions(prev => ({ ...prev, [idx]: !prev[idx] }))

  const filteredQuestions = searchTerm
    ? roleData.sections.flatMap((sec, si) =>
        sec.questions
          .filter(q => q.q.toLowerCase().includes(searchTerm.toLowerCase()) || q.a.toLowerCase().includes(searchTerm.toLowerCase()))
          .map(q => ({ ...q, section: sec.title, sectionIcon: sec.icon, si }))
      )
    : null

  const startInterview = () => {
    localStorage.setItem('selected_role', selectedRole)
    navigate('/interview')
  }

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', paddingBottom: 60 }}>

      {/* ── Hero ── */}
      <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', padding: '40px 24px 36px', textAlign: 'center' }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>📚</div>
        <h2 style={{ fontSize: 28, fontWeight: 900, color: '#fff', margin: '0 0 8px' }}>
          Interview Study Guide
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 15, margin: '0 0 24px' }}>
          Study role-specific questions and answers before your mock interview
        </p>

        {/* Search */}
        <div style={{ maxWidth: 480, margin: '0 auto', position: 'relative' }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>🔍</span>
          <input
            value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setOpenQuestions({}) }}
            placeholder="Search questions across all sections…"
            style={{ width: '100%', padding: '12px 16px 12px 42px', borderRadius: 12, border: 'none', fontSize: 14, boxSizing: 'border-box', outline: 'none' }}
          />
        </div>
      </div>

      <div style={{ maxWidth: 1060, margin: '0 auto', padding: '32px 24px 0' }}>

        {/* ── Search Results ── */}
        {searchTerm && (
          <div>
            <div style={{ fontSize: 14, color: '#64748b', marginBottom: 16 }}>
              {filteredQuestions.length} result{filteredQuestions.length !== 1 ? 's' : ''} for "<strong>{searchTerm}</strong>"
            </div>
            {filteredQuestions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No questions found. Try a different search term.</div>
            ) : filteredQuestions.map((q, i) => (
              <div key={i} style={s.qCard}>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
                  {q.sectionIcon} {q.section}
                </div>
                <div style={s.qText}>{q.q}</div>
                <div style={{ ...s.answerBox, marginTop: 12, display: 'block' }}>
                  <div style={s.answerLabel}>📝 Answer</div>
                  <p style={s.answerText}>{q.a}</p>
                </div>
                {q.tip && (
                  <div style={s.tipBox}>
                    <span style={s.tipLabel}>💡 Tip</span> {q.tip}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── Normal View ── */}
        {!searchTerm && (
          <>
            {/* Role Selector */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
                Select Role Track
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {roles.map(role => {
                  const rd      = STUDY_DATA[role]
                  const active  = selectedRole === role
                  return (
                    <button key={role} onClick={() => { setSelectedRole(role); setSelectedSection(0); setOpenQuestions({}) }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '10px 18px', borderRadius: 12,
                        background: active ? rd.color : '#fff',
                        color:      active ? '#fff'  : '#475569',
                        border:     `2px solid ${active ? rd.color : '#e2e8f0'}`,
                        fontWeight: 700, fontSize: 14, cursor: 'pointer', transition: 'all 0.2s',
                      }}>
                      <span>{rd.icon}</span> {role}
                    </button>
                  )
                })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24, alignItems: 'start' }}>

              {/* Section sidebar */}
              <div style={s.sidebar}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1.5, padding: '0 0 10px', borderBottom: '1px solid #f1f5f9', marginBottom: 8 }}>
                  Sections
                </div>
                {roleData.sections.map((sec, idx) => (
                  <button key={idx}
                    onClick={() => { setSelectedSection(idx); setOpenQuestions({}) }}
                    style={{
                      width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 8,
                      padding: '10px 12px', borderRadius: 10, border: 'none',
                      background: selectedSection === idx ? roleData.bg : 'transparent',
                      color:      selectedSection === idx ? roleData.color : '#475569',
                      fontWeight: selectedSection === idx ? 700 : 500,
                      fontSize: 13, cursor: 'pointer', marginBottom: 2, transition: 'all 0.15s',
                    }}>
                    <span>{sec.icon}</span>
                    <span>{sec.title}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 11, opacity: 0.6 }}>{sec.questions.length}</span>
                  </button>
                ))}

                {/* Start interview CTA */}
                <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>
                  <button onClick={startInterview}
                    style={{ width: '100%', padding: '11px', borderRadius: 10, border: 'none', background: roleData.color, color: '#fff', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>
                    🎤 Start Interview
                  </button>
                  <p style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center', marginTop: 8 }}>
                    Practice with AI using these questions
                  </p>
                </div>
              </div>

              {/* Questions panel */}
              <div>
                {/* Section header */}
                <div style={{ ...s.sectionHeader, borderLeft: `4px solid ${roleData.color}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: roleData.color, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
                        {selectedRole} · {sectionData.icon} {sectionData.title}
                      </div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>
                        {sectionData.questions.length} Key Questions to Know
                      </div>
                    </div>
                    <div style={{ background: roleData.bg, color: roleData.color, fontWeight: 800, fontSize: 22, width: 52, height: 52, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {sectionData.icon}
                    </div>
                  </div>
                </div>

                {/* Questions accordion */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {sectionData.questions.map((q, idx) => (
                    <div key={idx} style={s.qCard}>
                      {/* Question row */}
                      <button onClick={() => toggleQ(idx)} style={s.qBtn}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1 }}>
                          <div style={{ ...s.qNum, background: openQuestions[idx] ? roleData.color : '#f1f5f9', color: openQuestions[idx] ? '#fff' : '#475569' }}>
                            {idx + 1}
                          </div>
                          <span style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', textAlign: 'left', lineHeight: 1.5 }}>
                            {q.q}
                          </span>
                        </div>
                        <span style={{ fontSize: 20, color: roleData.color, flexShrink: 0, marginLeft: 12 }}>
                          {openQuestions[idx] ? '−' : '+'}
                        </span>
                      </button>

                      {/* Answer */}
                      {openQuestions[idx] && (
                        <div style={{ padding: '0 16px 16px' }}>
                          <div style={s.answerBox}>
                            <div style={s.answerLabel}>📝 Sample Answer</div>
                            <p style={s.answerText}>{q.a}</p>
                          </div>
                          {q.tip && (
                            <div style={s.tipBox}>
                              <span style={s.tipLabel}>💡 Interview Tip: </span>{q.tip}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Expand all / Collapse all */}
                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button
                    onClick={() => {
                      const all = {}
                      sectionData.questions.forEach((_, i) => { all[i] = true })
                      setOpenQuestions(all)
                    }}
                    style={{ ...s.smallBtn, background: roleData.bg, color: roleData.color, border: `1.5px solid ${roleData.color}30` }}>
                    ↕ Expand All
                  </button>
                  <button
                    onClick={() => setOpenQuestions({})}
                    style={{ ...s.smallBtn, background: '#fff', color: '#64748b', border: '1.5px solid #e2e8f0' }}>
                    ↑ Collapse All
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const s = {
  sidebar:       { background: '#fff', borderRadius: 16, padding: '16px', border: '1px solid #f1f5f9', boxShadow: '0 1px 6px rgba(0,0,0,0.05)', position: 'sticky', top: 20 },
  sectionHeader: { background: '#fff', borderRadius: 14, padding: '20px 20px 20px 24px', marginBottom: 16, border: '1px solid #f1f5f9', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' },
  qCard:         { background: '#fff', borderRadius: 14, border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
  qBtn:          { width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' },
  qNum:          { width: 28, height: 28, borderRadius: 8, fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' },
  qText:         { fontSize: 15, fontWeight: 600, color: '#0f172a', lineHeight: 1.5, margin: 0 },
  answerBox:     { background: '#f8fafc', borderRadius: 10, padding: '14px 16px', borderLeft: '3px solid #e2e8f0' },
  answerLabel:   { fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, display: 'block' },
  answerText:    { fontSize: 14, color: '#334155', margin: 0, lineHeight: 1.75 },
  tipBox:        { background: '#fffbeb', borderRadius: 10, padding: '10px 14px', marginTop: 10, fontSize: 13, color: '#92400e', borderLeft: '3px solid #fbbf24' },
  tipLabel:      { fontWeight: 700 },
  smallBtn:      { padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' },
}
