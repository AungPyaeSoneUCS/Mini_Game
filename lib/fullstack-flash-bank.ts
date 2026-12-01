// file: lib/fullstack-flash-bank.ts

export type FlashCategory =
  | "web-foundation"
  | "html"
  | "css"
  | "javascript"
  | "react"
  | "node"
  | "python"
  | "flask"
  | "cpp"
  | "fullstack";

export type FlashDifficulty = "easy" | "normal" | "hard";

export interface FlashQuestion {
  id: string;
  category: FlashCategory;
  difficulty: FlashDifficulty;
  question: string;
  options: [string, string, string, string];
  correct: number;
  explanation: string;
}

export interface FlashCategoryInfo {
  id: FlashCategory;
  label: string;
  short: string;
  icon: string;
  color: string;
  description: string;
}

export const FLASH_CATEGORIES: FlashCategoryInfo[] = [
  { id: "web-foundation", label: "Web Foundations", short: "Web", icon: "🌐", color: "#38bdf8", description: "HTML, CSS, and JavaScript basics that make websites work." },
  { id: "html", label: "HTML", short: "HTML", icon: "🧱", color: "#f97316", description: "Tags, structure, forms, and page meaning." },
  { id: "css", label: "CSS", short: "CSS", icon: "🎨", color: "#a78bfa", description: "Colors, layout, Flexbox, Grid, and responsive design." },
  { id: "javascript", label: "JavaScript", short: "JS", icon: "⚡", color: "#facc15", description: "Logic, variables, functions, events, and DOM." },
  { id: "react", label: "React", short: "React", icon: "⚛️", color: "#22d3ee", description: "Components, props, state, and hooks." },
  { id: "node", label: "Node.js", short: "Node", icon: "🟢", color: "#4ade80", description: "Servers, packages, files, and backend JavaScript." },
  { id: "python", label: "Python", short: "Py", icon: "🐍", color: "#60a5fa", description: "Friendly code for logic, data, and programs." },
  { id: "flask", label: "Flask", short: "Flask", icon: "🧪", color: "#fb7185", description: "Simple Python web apps, routes, and templates." },
  { id: "cpp", label: "C++", short: "C++", icon: "🚀", color: "#818cf8", description: "Fast code, variables, loops, and problem solving." },
  { id: "fullstack", label: "Full Stack", short: "Full", icon: "🧩", color: "#2dd4bf", description: "Front end, back end, databases, and how they connect." },
];

interface Fact {
  q: string;
  a: string;
  wrong: [string, string, string];
  e: string;
  d: FlashDifficulty;
}

// (removed dead builder; makeFacts below is the active builder)

// Better builder that tracks correct index
interface Built { options: [string, string, string, string]; correct: number }
function shuffleOptions(answer: string, wrong: [string, string, string], seed: number): Built {
  const arr: string[] = [answer, ...wrong];
  // deterministic shuffle
  let s = seed >>> 0;
  const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0xffffffff; };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return { options: arr as [string, string, string, string], correct: arr.indexOf(answer) };
}

function bumpDifficulty(d: FlashDifficulty): FlashDifficulty {
  if (d === "easy") return "normal";
  if (d === "normal") return "hard";
  return "hard";
}

function makeFacts(category: FlashCategory, facts: Fact[]): FlashQuestion[] {
  const out: FlashQuestion[] = [];
  facts.forEach((f, i) => {
    const vA = shuffleOptions(f.a, f.wrong, i * 11 + 1);
    out.push({ id: `${category}-${i}-a`, category, difficulty: f.d, question: f.q, options: vA.options, correct: vA.correct, explanation: f.e });

    const vB = shuffleOptions(f.a, f.wrong, i * 11 + 2);
    out.push({
      id: `${category}-${i}-b`, category, difficulty: f.d,
      question: `Choose the right answer: ${f.q}`,
      options: vB.options, correct: vB.correct, explanation: f.e,
    });

    const vC = shuffleOptions(f.a, f.wrong, i * 11 + 3);
    out.push({
      id: `${category}-${i}-c`, category, difficulty: bumpDifficulty(f.d),
      question: `In ${labelFor(category)}, ${f.q.charAt(0).toLowerCase()}${f.q.slice(1)}`,
      options: vC.options, correct: vC.correct, explanation: f.e,
    });
  });
  // Trim or pad to 450
  return ensureCount(category, out, 450);
}

function labelFor(c: FlashCategory): string {
  return FLASH_CATEGORIES.find(x => x.id === c)?.label ?? c;
}

function ensureCount(category: FlashCategory, questions: FlashQuestion[], target: number): FlashQuestion[] {
  if (questions.length >= target) return questions.slice(0, target);
  const out = [...questions];
  let i = 0;
  while (out.length < target) {
    const src = questions[i % questions.length];
    const v = shuffleOptions(src.options[src.correct], src.options.filter((_, idx) => idx !== src.correct) as [string, string, string], out.length * 13 + 7);
    out.push({
      ...src,
      id: `${category}-pad-${out.length}`,
      question: `Quick check: ${src.question}`,
      options: v.options,
      correct: v.correct,
      difficulty: src.difficulty,
    });
    i++;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Fact pools - curated for ages 10-16, clear and educational          */
/* ------------------------------------------------------------------ */

const WEB_FOUNDATION_FACTS: Fact[] = [
  { q: "What does HTML do on a web page?", a: "It gives the page structure and content", wrong: ["It makes the page colorful", "It stores database data", "It runs the server"], e: "HTML is the structure of a web page, like the skeleton of a body.", d: "easy" },
  { q: "What does CSS do on a web page?", a: "It controls how the page looks", wrong: ["It stores user passwords", "It creates the database", "It runs Python code"], e: "CSS styles the page with colors, fonts, spacing, and layout.", d: "easy" },
  { q: "What does JavaScript do on a web page?", a: "It makes the page interactive", wrong: ["It replaces the internet", "It only changes font color", "It creates HTML tags automatically"], e: "JavaScript adds behavior, like buttons responding to clicks.", d: "easy" },
  { q: "Which file extension is usually used for a web page?", a: ".html", wrong: [".csss", ".web", ".page"], e: "HTML files commonly end with .html.", d: "easy" },
  { q: "Which file extension is commonly used for styles?", a: ".css", wrong: [".style", ".html", ".paint"], e: "CSS files usually end with .css.", d: "easy" },
  { q: "Which file extension is commonly used for JavaScript?", a: ".js", wrong: [".java", ".script", ".jsxonly"], e: "JavaScript files commonly end with .js.", d: "easy" },
  { q: "What is a browser?", a: "A program that shows websites", wrong: ["A type of keyboard", "A coding language", "A server room"], e: "Browsers like Chrome or Firefox display web pages.", d: "easy" },
  { q: "What is a website?", a: "A collection of web pages", wrong: ["A single image file", "A computer virus", "A type of cable"], e: "A website is made of one or more related web pages.", d: "easy" },
  { q: "What does URL stand for?", a: "Uniform Resource Locator", wrong: ["Universal Render Link", "User Ready Language", "Unified Route List"], e: "A URL is the address of a resource on the web.", d: "easy" },
  { q: "What is the homepage of a website?", a: "The main starting page", wrong: ["The footer", "The database", "The browser settings"], e: "The homepage is usually the first page people see.", d: "easy" },
  { q: "What is a hyperlink?", a: "A clickable link to another place", wrong: ["A fast computer", "A large heading", "A picture border"], e: "Hyperlinks take you to another page or section.", d: "easy" },
  { q: "Which part of a URL is 'example.com'?", a: "The domain name", wrong: ["The password", "The CSS class", "The browser tab"], e: "The domain name identifies the website address.", d: "normal" },
  { q: "What does HTTPS help with?", a: "Keeping web communication secure", wrong: ["Making images bigger", "Removing CSS", "Changing HTML tags"], e: "HTTPS encrypts data between browser and server.", d: "normal" },
  { q: "What is a web server?", a: "A computer/program that sends web pages to browsers", wrong: ["A browser plugin", "A CSS file", "A mouse device"], e: "Servers respond to browser requests with web content.", d: "normal" },
  { q: "What is front end development?", a: "Building what users see and interact with", wrong: ["Managing server hardware", "Only writing databases", "Only fixing Wi-Fi"], e: "Front end is the visible, interactive part of a site.", d: "normal" },
  { q: "What is back end development?", a: "Building server-side logic and data handling", wrong: ["Choosing page colors only", "Drawing logos", "Making fonts bigger"], e: "Back end handles data, rules, and server responses.", d: "normal" },
  { q: "What is a bug in programming?", a: "A mistake that causes wrong behavior", wrong: ["A computer insect", "A feature request", "A fast program"], e: "Bugs are errors in code or logic.", d: "easy" },
  { q: "What does debugging mean?", a: "Finding and fixing problems in code", wrong: ["Deleting all code", "Making code colorful", "Adding more bugs"], e: "Debugging is the process of fixing bugs.", d: "easy" },
  { q: "What is responsive design?", a: "A design that works well on different screen sizes", wrong: ["A design that replies to emails", "A design with only one color", "A design that loads slowly"], e: "Responsive sites adapt to phones, tablets, and desktops.", d: "normal" },
  { q: "What is an API?", a: "A way for programs to talk to each other", wrong: ["A picture format", "A kind of monitor", "A CSS animation"], e: "APIs let software share data or actions.", d: "normal" },
  { q: "What is a database used for?", a: "Storing and organizing data", wrong: ["Styling buttons", "Drawing images", "Playing music only"], e: "Databases keep data so apps can save and read it.", d: "easy" },
  { q: "What is a tag in HTML?", a: "A keyword in angle brackets that defines elements", wrong: ["A CSS color", "A JavaScript variable", "A server name"], e: "HTML tags like <p> define elements.", d: "easy" },
  { q: "What is an element in HTML?", a: "A part of a page made by tags and content", wrong: ["A browser setting", "A database row", "A Python function"], e: "An element can include opening tag, content, and closing tag.", d: "normal" },
  { q: "What is a CSS selector?", a: "A pattern that chooses which elements to style", wrong: ["A JavaScript loop", "An HTML file", "A server route"], e: "Selectors target elements for styling.", d: "normal" },
  { q: "What is a function in programming?", a: "A reusable block of code that does a task", wrong: ["A web page", "A computer screen", "A file folder"], e: "Functions help organize and reuse code.", d: "easy" },
  { q: "What is a variable?", a: "A named place to store a value", wrong: ["A type of website", "A keyboard key", "A browser tab"], e: "Variables hold data that can be used later.", d: "easy" },
  { q: "What is an algorithm?", a: "Step-by-step instructions to solve a problem", wrong: ["A computer brand", "A random guess", "A website color"], e: "Algorithms are clear steps for completing a task.", d: "normal" },
  { q: "What does 'open source' mean?", a: "Code that people can view and often contribute to", wrong: ["Code that costs extra", "Code that never changes", "Code without bugs"], e: "Open source projects share their source code.", d: "normal" },
  { q: "What is version control?", a: "A system for tracking code changes over time", wrong: ["A volume button", "A browser update", "A CSS property"], e: "Git is a popular version control system.", d: "normal" },
  { q: "What is GitHub?", a: "A platform for hosting and collaborating on code", wrong: ["A programming language", "A web browser", "A database"], e: "GitHub hosts Git repositories and collaboration tools.", d: "easy" },
  { q: "What is a domain name?", a: "The human-friendly address of a website", wrong: ["A password", "A server CPU", "A CSS class"], e: "Domain names like example.com are easier than IP addresses.", d: "easy" },
  { q: "What is an IP address?", a: "A number address that identifies a device on a network", wrong: ["A website title", "An HTML tag", "A CSS color"], e: "IP addresses help computers find each other.", d: "normal" },
  { q: "What does HTTP stand for?", a: "HyperText Transfer Protocol", wrong: ["High Tech Text Program", "Home Tool Transfer Page", "Hyper Transfer Text Process"], e: "HTTP is a protocol for transferring web data.", d: "normal" },
  { q: "What is a cookie in web browsing?", a: "Small data stored by a website in your browser", wrong: ["A snack file", "A virus always", "A CSS style"], e: "Cookies can remember settings or sessions.", d: "normal" },
  { q: "What is a form used for on websites?", a: "Collecting input from users", wrong: ["Playing videos", "Changing server hardware", "Drawing images"], e: "Forms collect names, messages, choices, and more.", d: "easy" },
  { q: "What is accessibility in web design?", a: "Making websites usable for more people, including disabilities", wrong: ["Making sites only for experts", "Removing keyboard support", "Using tiny text"], e: "Accessible design helps everyone use the web.", d: "normal" },
  { q: "What is alt text for images?", a: "Text that describes an image", wrong: ["A hidden password", "An image filter", "A font style"], e: "Alt text helps screen readers and appears if images fail.", d: "normal" },
  { q: "What is a pixel?", a: "A tiny dot that makes up a digital image or screen", wrong: ["A type of code", "A browser", "A server"], e: "Screens display images using many pixels.", d: "easy" },
  { q: "What is a comment in code?", a: "A note for humans that the computer ignores", wrong: ["A command that always runs", "A bug", "A password"], e: "Comments explain code to people.", d: "easy" },
  { q: "What is a loop?", a: "Code that repeats until a condition changes", wrong: ["A broken link", "A page layout", "A database table"], e: "Loops repeat actions efficiently.", d: "easy" },
  { q: "What is an if statement?", a: "Code that runs only when a condition is true", wrong: ["A loop that never ends", "A CSS rule", "An image tag"], e: "If statements let programs make decisions.", d: "easy" },
  { q: "What is an array/list?", a: "A collection of values in order", wrong: ["A single number", "A web server", "A font family"], e: "Arrays store multiple items in one variable.", d: "easy" },
  { q: "What is a string in programming?", a: "Text inside quotes", wrong: ["A rope", "A number only", "A CSS file"], e: "Strings represent text values.", d: "easy" },
  { q: "What is a Boolean value?", a: "A value that is true or false", wrong: ["A long text", "A decimal number", "A picture"], e: "Booleans are used in conditions and logic.", d: "easy" },
  { q: "What is a file path?", a: "The location of a file in folders", wrong: ["A website password", "A coding language", "A monitor size"], e: "Paths tell the computer where to find files.", d: "normal" },
  { q: "What is a library in programming?", a: "Reusable code others have written", wrong: ["A room of books only", "A browser tab", "A computer virus"], e: "Libraries help you build faster by reusing code.", d: "normal" },
  { q: "What is a framework?", a: "A structured set of tools for building apps", wrong: ["A picture frame", "A single variable", "A database row"], e: "Frameworks give structure and common features.", d: "normal" },
  { q: "What is a user interface (UI)?", a: "The parts of an app people see and use", wrong: ["The server database", "The Wi-Fi router", "The code compiler"], e: "UI includes buttons, text, images, and layout.", d: "easy" },
  { q: "What is UX?", a: "User experience - how easy and pleasant something is to use", wrong: ["User extra code", "Universal XML", "Unknown execution"], e: "UX focuses on how people feel while using a product.", d: "normal" },
  { q: "What does 'deploy' mean in web development?", a: "Publish an app so people can use it", wrong: ["Delete an app", "Write a comment", "Change a font"], e: "Deployment makes your app available online.", d: "normal" },
  { q: "What is localhost?", a: "Your own computer used as a local server address", wrong: ["A public website", "A CSS framework", "A database password"], e: "Localhost usually means 127.0.0.1 on your machine.", d: "normal" },
  { q: "What is a browser developer tool?", a: "A built-in tool for inspecting and debugging web pages", wrong: ["A game controller", "A server", "A programming language"], e: "DevTools help inspect HTML, CSS, and JavaScript.", d: "normal" },
  { q: "What is caching?", a: "Saving data temporarily so it loads faster next time", wrong: ["Deleting files", "Encrypting passwords", "Writing HTML"], e: "Caches reduce repeated work and speed up loading.", d: "hard" },
  { q: "What is a client in web apps?", a: "The device or program requesting information", wrong: ["The database", "The server rack", "The internet cable"], e: "In web apps, the browser is often the client.", d: "normal" },
  { q: "What is a server response?", a: "What the server sends back after a request", wrong: ["A keyboard click", "A CSS class", "A browser tab"], e: "Responses can include HTML, JSON, images, and status codes.", d: "normal" },
  { q: "What is JSON commonly used for?", a: "Sending structured data between systems", wrong: ["Styling web pages", "Creating databases", "Drawing icons"], e: "JSON is a lightweight text format for data.", d: "normal" },
  { q: "What is a 404 error?", a: "The requested page was not found", wrong: ["The server is perfect", "The page loaded successfully", "The password is correct"], e: "404 means the resource could not be found.", d: "easy" },
  { q: "What is a 200 status code?", a: "The request was successful", wrong: ["Page not found", "Server crashed", "Forbidden"], e: "HTTP 200 OK means success.", d: "normal" },
  { q: "What is a navigation bar?", a: "A section with links to move around a site", wrong: ["A database table", "A code compiler", "A server log"], e: "Nav bars help users find pages.", d: "easy" },
  { q: "What is a footer on a website?", a: "The bottom section of a page", wrong: ["The top logo", "The database", "The browser address bar"], e: "Footers often contain links, copyright, or contact info.", d: "easy" },
  { q: "What does mobile-first design mean?", a: "Designing for small screens first, then larger ones", wrong: ["Only making mobile apps", "Removing desktop support", "Using only phones to code"], e: "Mobile-first helps ensure good small-screen experiences.", d: "hard" },
  { q: "What is a wireframe?", a: "A simple sketch of a page layout", wrong: ["A finished website", "A database", "A JavaScript function"], e: "Wireframes plan structure before detailed design.", d: "hard" },
  { q: "What is a prototype?", a: "An early model used to test an idea", wrong: ["The final product always", "A bug report", "A server"], e: "Prototypes help test design and flow early.", d: "normal" },
  { q: "What is a backend API endpoint?", a: "A specific URL where the server handles a request", wrong: ["A CSS class", "An image file", "A browser tab"], e: "Endpoints are routes like /api/users.", d: "hard" },
  { q: "What does 'full stack' mean?", a: "Working with both front end and back end", wrong: ["Only designing images", "Only managing databases", "Only writing HTML"], e: "Full stack developers work across layers of an app.", d: "normal" },
  { q: "What is a cloud service?", a: "Computing resources delivered over the internet", wrong: ["Weather software", "A CSS effect", "A local USB drive only"], e: "Cloud services host apps, data, and tools online.", d: "normal" },
  { q: "What is a password hash?", a: "A scrambled version of a password stored safely", wrong: ["The plain password", "A username", "A cookie banner"], e: "Hashing helps protect passwords if data is leaked.", d: "hard" },
  { q: "What is two-factor authentication?", a: "Using two steps to prove your identity", wrong: ["Two passwords that are the same", "Logging in twice for fun", "A type of CSS"], e: "2FA adds extra security beyond a password.", d: "hard" },
  { q: "What is a chatbot?", a: "A program that can talk with users", wrong: ["A robot cat", "A browser", "A database"], e: "Chatbots respond to messages using rules or AI.", d: "easy" },
  { q: "What is machine code?", a: "Low-level instructions a computer can run directly", wrong: ["HTML", "A chat message", "A picture"], e: "Machine code is very close to what hardware understands.", d: "hard" },
  { q: "What is a compiler?", a: "A tool that translates code into another form, often machine code", wrong: ["A browser", "A keyboard", "A website"], e: "Compilers turn source code into runnable programs.", d: "hard" },
  { q: "What is an interpreter?", a: "A tool that runs code by reading it step by step", wrong: ["A graphic designer", "A server rack", "A database index"], e: "Interpreters execute code without a separate compile step in the same way.", d: "hard" },
  { q: "What is a syntax error?", a: "A mistake in code grammar/rules", wrong: ["A slow internet connection", "A correct program", "A design choice"], e: "Syntax errors happen when code breaks language rules.", d: "easy" },
  { q: "What is logic error?", a: "Code runs but gives the wrong result", wrong: ["Code won't start at all", "A missing file", "A server outage"], e: "Logic errors are mistakes in the program's reasoning.", d: "normal" },
  { q: "What is a browser tab?", a: "A separate page view inside one browser window", wrong: ["A keyboard key", "A server", "A database"], e: "Tabs let you open multiple pages in one window.", d: "easy" },
  { q: "What is a search engine?", a: "A tool that helps you find information on the web", wrong: ["A code editor", "A database table", "A CSS file"], e: "Search engines index and find web content.", d: "easy" },
  { q: "What does SEO stand for?", a: "Search Engine Optimization", wrong: ["Server Engine Option", "Simple Easy Output", "Secure Email Operation"], e: "SEO helps websites be found in search results.", d: "hard" },
  { q: "What is a CMS?", a: "Content Management System", wrong: ["Code Making Script", "Computer Main Server", "Central Mail Service"], e: "A CMS helps people manage website content.", d: "hard" },
  { q: "What is a README file?", a: "A file that explains a project", wrong: ["A secret key", "A database", "A compiled program"], e: "README files help people understand how to use a project.", d: "easy" },
  { q: "What is open in a browser address bar?", a: "The URL of the current page", wrong: ["The page's CSS", "The server password", "The database"], e: "The address bar shows where you are on the web.", d: "easy" },
  { q: "What is a favicon?", a: "A small icon shown in the browser tab", wrong: ["A favorite video", "A footer link", "A database key"], e: "Favicons help identify sites in tabs and bookmarks.", d: "normal" },
  { q: "What does CSS stand for?", a: "Cascading Style Sheets", wrong: ["Computer Style System", "Creative Site Sheets", "Colorful Simple Styles"], e: "CSS controls presentation and layout.", d: "easy" },
  { q: "What does HTML stand for?", a: "HyperText Markup Language", wrong: ["HighText Machine Language", "Hyper Transfer Main Link", "Home Tool Markup List"], e: "HTML is the markup language for web pages.", d: "easy" },
  { q: "What is a web app?", a: "An application that runs in a web browser", wrong: ["A desktop only program", "A phone charger", "A Wi-Fi router"], e: "Web apps are accessed through browsers.", d: "easy" },
  { q: "What is a loading spinner?", a: "A visual sign that something is loading", wrong: ["A database", "A server error", "A password field"], e: "Spinners give feedback while waiting.", d: "easy" },
  { q: "What is a modal?", a: "A dialog box that appears over the page", wrong: ["A page footer", "A database table", "A CSS color"], e: "Modals focus attention on an important message or action.", d: "normal" },
  { q: "What is a tooltip?", a: "A small hint that appears when hovering or focusing", wrong: ["A full page", "A server log", "A database"], e: "Tooltips give extra information.", d: "normal" },
  { q: "What is a dropdown menu?", a: "A menu that shows options when opened", wrong: ["A falling image", "A database", "A server crash"], e: "Dropdowns save space by hiding options until needed.", d: "easy" },
  { q: "What is a checkbox?", a: "A control that can be checked or unchecked", wrong: ["A text paragraph", "A page title", "A server"], e: "Checkboxes allow selecting options.", d: "easy" },
  { q: "What is a radio button?", a: "A control for choosing one option from a group", wrong: ["A music player", "A checkbox for many choices", "A link"], e: "Radio buttons are used for single-choice selections.", d: "normal" },
  { q: "What is a text input field?", a: "A box where users can type text", wrong: ["An image", "A database", "A server"], e: "Text inputs collect user text.", d: "easy" },
  { q: "What is a button in a UI?", a: "A clickable control that triggers an action", wrong: ["A paragraph", "A database table", "A server file"], e: "Buttons let users submit, open, or start actions.", d: "easy" },
  { q: "What is a progress bar?", a: "A visual indicator of how much is complete", wrong: ["A navigation menu", "A password", "A database key"], e: "Progress bars show task completion.", d: "easy" },
  { q: "What is a dashboard?", a: "A screen showing important information at a glance", wrong: ["A car part only", "A database", "A CSS file"], e: "Dashboards summarize key data and actions.", d: "normal" },
  { q: "What is a notification?", a: "A message that tells the user something happened", wrong: ["A database table", "A CSS selector", "A server"], e: "Notifications alert users about events or updates.", d: "easy" },
  { q: "What is a profile picture/avatar?", a: "An image representing a user", wrong: ["A password", "A database", "A server log"], e: "Avatars help identify users visually.", d: "easy" },
  { q: "What is dark mode?", a: "A color theme with dark backgrounds and light text", wrong: ["A mode with no screen", "A server setting", "A database"], e: "Dark mode can reduce glare in low light.", d: "easy" },
  { q: "What is light mode?", a: "A color theme with light backgrounds and dark text", wrong: ["A flashlight", "A browser bug", "A server"], e: "Light mode is a bright, common interface theme.", d: "easy" },
  { q: "What is a theme in apps?", a: "A set of visual styles like colors and fonts", wrong: ["A database schema", "A server route", "A programming loop"], e: "Themes control the look and feel of an app.", d: "easy" },
  { q: "What is a keyboard shortcut?", a: "A key combination that performs an action quickly", wrong: ["A broken keyboard", "A long password", "A server command only"], e: "Shortcuts save time, like Ctrl+C to copy.", d: "easy" },
  { q: "What does copy-paste do?", a: "Duplicates content from one place to another", wrong: ["Deletes files", "Compiles code", "Creates a server"], e: "Copy-paste moves or duplicates text/data.", d: "easy" },
  { q: "What is a screenshot?", a: "An image of what is on your screen", wrong: ["A screen repair", "A code bug", "A database"], e: "Screenshots capture the current display.", d: "easy" },
  { q: "What is a file upload?", a: "Sending a file from your device to a website/server", wrong: ["Downloading a file", "Deleting a file", "Renaming a file"], e: "Uploads move files to another system.", d: "easy" },
  { q: "What is a download?", a: "Receiving a file from the internet to your device", wrong: ["Uploading a file", "Deleting a server", "Compiling code"], e: "Downloads save remote files locally.", d: "easy" },
  { q: "What is streaming?", a: "Playing media while it is being received", wrong: ["Downloading everything first always", "Deleting media", "Coding in C++"], e: "Streaming lets you watch or listen without full download first.", d: "normal" },
  { q: "What is a QR code?", a: "A scannable code that stores information", wrong: ["A password", "A CSS file", "A database"], e: "QR codes can encode URLs or text.", d: "easy" },
  { q: "What is spam?", a: "Unwanted or junk messages", wrong: ["Useful email always", "A programming language", "A secure password"], e: "Spam is unwanted digital communication.", d: "easy" },
  { q: "What is phishing?", a: "A trick to steal information by pretending to be trustworthy", wrong: ["A fishing game", "A safe email", "A CSS technique"], e: "Phishing tries to steal passwords or personal data.", d: "normal" },
  { q: "What is encryption?", a: "Scrambling data so only authorized people can read it", wrong: ["Deleting data", "Making data public", "Styling data"], e: "Encryption protects information.", d: "hard" },
  { q: "What is a username?", a: "A name that identifies a user account", wrong: ["A password", "A server", "A database"], e: "Usernames identify accounts; passwords prove access.", d: "easy" },
  { q: "What is a strong password?", a: "A hard-to-guess password with varied characters", wrong: ["1234", "password", "Your name only"], e: "Strong passwords improve account security.", d: "easy" },
  { q: "What is software?", a: "Programs and instructions that run on computers", wrong: ["Physical computer parts", "A monitor cable", "A keyboard"], e: "Software is the non-physical part of computing.", d: "easy" },
  { q: "What is hardware?", a: "The physical parts of a computer", wrong: ["Apps and code", "Websites", "Files only"], e: "Hardware includes keyboard, screen, CPU, etc.", d: "easy" },
  { q: "What is an operating system?", a: "Software that manages computer hardware and programs", wrong: ["A web browser only", "A single game", "A keyboard"], e: "Examples include Windows, macOS, Linux, Android.", d: "normal" },
  { q: "What is RAM?", a: "Short-term memory a computer uses while working", wrong: ["Long-term storage", "A monitor", "A programming language"], e: "RAM helps running programs access data quickly.", d: "hard" },
  { q: "What is storage (SSD/HDD)?", a: "Long-term place where files are kept", wrong: ["Short-term memory only", "A mouse", "A browser"], e: "Storage keeps files even when power is off.", d: "normal" },
  { q: "What is a CPU?", a: "The main processor that runs instructions", wrong: ["A screen", "A keyboard", "A website"], e: "The CPU is like the brain of the computer.", d: "normal" },
  { q: "What is an input device?", a: "A device used to send data to a computer", wrong: ["A printer only", "A speaker only", "A monitor only"], e: "Keyboard and mouse are input devices.", d: "easy" },
  { q: "What is an output device?", a: "A device that shows or sends results from a computer", wrong: ["A keyboard", "A mouse", "A microphone"], e: "Monitors and printers are output devices.", d: "easy" },
  { q: "What is Wi-Fi?", a: "Wireless technology for connecting to networks", wrong: ["A type of cable", "A programming language", "A browser"], e: "Wi-Fi lets devices connect without wires.", d: "easy" },
  { q: "What is Bluetooth?", a: "Short-range wireless connection between devices", wrong: ["A blue tooth", "A website", "A database"], e: "Bluetooth connects things like headphones and keyboards.", d: "easy" },
  { q: "What is a URL parameter?", a: "Extra information added to a URL, often after ?", wrong: ["A password", "A CSS style", "A server room"], e: "URL parameters pass values like ?page=2.", d: "hard" },
  { q: "What is a query in databases?", a: "A request for data", wrong: ["A password", "A web page style", "A keyboard"], e: "Queries ask the database to find or change data.", d: "normal" },
  { q: "What is a chart in a dashboard?", a: "A visual way to show data", wrong: ["A database table only", "A password", "A server"], e: "Charts make data easier to understand.", d: "easy" },
  { q: "What is debugging console?", a: "A tool that shows messages and errors from code", wrong: ["A game console", "A server room", "A keyboard"], e: "The console helps developers see what's happening.", d: "normal" },
  { q: "What is a code editor?", a: "A program for writing and editing code", wrong: ["A web browser only", "A database", "A compiler only"], e: "VS Code is a popular code editor.", d: "easy" },
  { q: "What is an IDE?", a: "Integrated Development Environment", wrong: ["Internet Data Engine", "Internal Design Element", "Image Drawing Editor"], e: "An IDE combines editor, tools, and debugging features.", d: "hard" },
  { q: "What is a terminal/command line?", a: "A text interface for running commands", wrong: ["A train station", "A browser only", "A CSS file"], e: "Terminals let you run commands directly.", d: "normal" },
  { q: "What is a folder/directory?", a: "A place to organize files", wrong: ["A file type", "A program", "A website"], e: "Folders help keep files organized.", d: "easy" },
  { q: "What is a file extension?", a: "The ending of a filename that shows its type", wrong: ["A file size", "A password", "A folder"], e: "Examples: .html, .css, .js, .py.", d: "easy" },
  { q: "What is a backup?", a: "A copy of data kept safe in case something goes wrong", wrong: ["A deleted file", "A virus", "A password"], e: "Backups protect against data loss.", d: "easy" },
  { q: "What is cloud storage?", a: "Saving files on internet servers instead of only on your device", wrong: ["Saving in clouds", "Only RAM", "A browser tab"], e: "Cloud storage lets you access files from different devices.", d: "normal" },
  { q: "What is a login session?", a: "A period while a user is signed in", wrong: ["A password", "A database", "A CSS class"], e: "Sessions help apps remember signed-in users.", d: "hard" },
  { q: "What is a logout button?", a: "A control that ends a user's signed-in session", wrong: ["A delete account button always", "A download button", "A refresh button"], e: "Logging out helps keep accounts secure.", d: "easy" },
  { q: "What is a captcha?", a: "A test to check if a user is human", wrong: ["A password manager", "A database", "A browser"], e: "Captchas help block automated bots.", d: "normal" },
  { q: "What is an emoji?", a: "A small icon used to express ideas or feelings", wrong: ["A programming language", "A database", "A server"], e: "Emojis are used in messages and interfaces.", d: "easy" },
  { q: "What is a hyperlink color usually indicating visited links?", a: "Browsers often show visited links differently", wrong: ["Visited links disappear", "Visited links become images", "Visited links delete cookies"], e: "Browsers can style visited links to help users.", d: "hard" },
  { q: "What is a home button in apps?", a: "A control that takes you to the main screen", wrong: ["A power button", "A delete button", "A save button"], e: "Home buttons help users navigate back to start.", d: "easy" },
  { q: "What is a settings page?", a: "A place where users can change preferences", wrong: ["A database", "A server log", "A homepage only"], e: "Settings let users customize behavior or appearance.", d: "easy" },
  { q: "What is a toggle switch in UI?", a: "A control that turns something on or off", wrong: ["A text field", "A link", "A picture"], e: "Toggles are used for binary settings.", d: "easy" },
  { q: "What is a slider control?", a: "A control for choosing a value by dragging", wrong: ["A page transition only", "A database", "A keyboard"], e: "Sliders are good for ranges like volume.", d: "easy" },
  { q: "What is a search bar?", a: "An input where users type to find something", wrong: ["A navigation footer", "A database", "A server"], e: "Search bars help users locate content quickly.", d: "easy" },
  { q: "What is pagination?", a: "Splitting content across multiple pages", wrong: ["Deleting pages", "Styling text", "Encrypting data"], e: "Pagination helps manage large lists of content.", d: "normal" },
  { q: "What is infinite scroll?", a: "Loading more content as the user scrolls down", wrong: ["A page that never loads", "A broken mouse", "A footer"], e: "Infinite scroll continuously loads content.", d: "normal" },
  { q: "What is a breadcrumb navigation?", a: "A trail showing where you are in a site", wrong: ["A cookie warning", "A footer", "A database path only"], e: "Breadcrumbs help users understand site location.", d: "hard" },
  { q: "What is a landing page?", a: "A page designed for a specific first visit or goal", wrong: ["A 404 page", "A database", "A server"], e: "Landing pages often focus on one action or message.", d: "normal" },
  { q: "What is responsive image?", a: "An image that adapts to screen size or resolution", wrong: ["An image that talks", "An animated GIF only", "A broken image"], e: "Responsive images improve performance and layout.", d: "hard" },
  { q: "What is a form validation?", a: "Checking user input before accepting it", wrong: ["Deleting input", "Styling a form", "Sending spam"], e: "Validation helps catch missing or wrong input.", d: "normal" },
  { q: "What is a required field?", a: "A form field that must be filled in", wrong: ["An optional field", "A hidden field always", "A button"], e: "Required fields prevent incomplete submissions.", d: "easy" },
  { q: "What is placeholder text?", a: "Hint text shown inside an input before typing", wrong: ["A password", "A label always", "A submitted value"], e: "Placeholders give examples or hints.", d: "easy" },
  { q: "What is a label in forms?", a: "Text that describes what an input is for", wrong: ["A placeholder only", "A button", "A database"], e: "Labels improve usability and accessibility.", d: "normal" },
  { q: "What is a submit button?", a: "A button that sends form data", wrong: ["A reset button", "A link", "A checkbox"], e: "Submit buttons trigger form submission.", d: "easy" },
  { q: "What is a reset button?", a: "A button that clears form fields to defaults", wrong: ["A submit button", "A delete account button", "A download button"], e: "Reset returns form inputs to initial values.", d: "normal" },
  { q: "What is a hero section?", a: "A large prominent section at the top of a page", wrong: ["A footer", "A database", "A hidden menu"], e: "Hero sections often contain the main message and call to action.", d: "normal" },
  { q: "What is a call to action (CTA)?", a: "A prompt that encourages users to take an action", wrong: ["A server error", "A database query", "A footer copyright"], e: "Examples: 'Sign up', 'Play now', 'Learn more'.", d: "normal" },
  { q: "What is whitespace in design?", a: "Empty space used to improve readability and layout", wrong: ["Wasted space always", "White text only", "A bug"], e: "Whitespace helps content breathe and feel clear.", d: "normal" },
  { q: "What is contrast in design?", a: "Difference between elements, like text and background", wrong: ["Same colors everywhere", "A font size", "A database"], e: "Good contrast improves readability.", d: "normal" },
  { q: "What is alignment in design?", a: "Lining up elements to create order", wrong: ["Random placement", "Making everything big", "Using one color"], e: "Alignment makes layouts feel organized.", d: "normal" },
  { q: "What is a grid layout?", a: "A layout based on rows and columns", wrong: ["A random layout", "A list only", "A database"], e: "Grids help organize content consistently.", d: "normal" },
  { q: "What is a prototype in coding?", a: "A working draft to test ideas", wrong: ["Final code", "A bug", "A comment"], e: "Prototypes help you learn before building the full thing.", d: "easy" },
  { q: "What is debugging by printing/logging?", a: "Showing values to understand what code is doing", wrong: ["Printing paper", "Deleting code", "Styling UI"], e: "Logs help trace program behavior.", d: "normal" },
  { q: "What is a test case?", a: "A specific check to see if code behaves correctly", wrong: ["A suitcase", "A random guess", "A deployment"], e: "Test cases verify expected behavior.", d: "hard" },
  { q: "What is edge case?", a: "An unusual situation that can break assumptions", wrong: ["The center case", "A normal case always", "A CSS border"], e: "Edge cases test limits and unusual inputs.", d: "hard" },
  { q: "What is refactoring?", a: "Improving code structure without changing behavior", wrong: ["Adding bugs", "Deleting features", "Changing the UI only"], e: "Refactoring makes code cleaner and easier to maintain.", d: "hard" },
  { q: "What is pseudocode?", a: "Plain-language steps that describe an algorithm", wrong: ["Fake code that runs", "A programming language", "A bug"], e: "Pseudocode helps plan before coding.", d: "normal" },
  { q: "What is a flowchart?", a: "A diagram showing steps and decisions in a process", wrong: ["A chart of river flow", "A database table", "A CSS file"], e: "Flowcharts visualize logic and decisions.", d: "normal" },
  { q: "What is iteration?", a: "Repeating a process or loop cycle", wrong: ["Deleting code", "A single run only", "A comment"], e: "Each loop pass is an iteration.", d: "normal" },
  { q: "What is a condition?", a: "An expression that can be true or false", wrong: ["A loop", "A variable name", "A file"], e: "Conditions control decisions in code.", d: "easy" },
  { q: "What is an event in web pages?", a: "Something that happens, like a click or key press", wrong: ["A party only", "A database", "A server"], e: "JavaScript can respond to events.", d: "easy" },
  { q: "What is a click event?", a: "An event triggered when a user clicks", wrong: ["A page load", "A server restart", "A CSS hover only"], e: "Click events are common for buttons.", d: "easy" },
  { q: "What is keyboard input?", a: "Data entered by pressing keys", wrong: ["Mouse movement", "Screen touch only", "Audio output"], e: "Apps can respond to keyboard events.", d: "easy" },
  { q: "What is a bug report?", a: "A description of a problem found in software", wrong: ["A feature", "A compliment", "A deployment"], e: "Bug reports help developers fix issues.", d: "normal" },
  { q: "What is a feature?", a: "A capability or function in software", wrong: ["A bug", "A crash", "A typo"], e: "Features are things the software can do.", d: "easy" },
  { q: "What is a user story?", a: "A short description of a feature from a user's perspective", wrong: ["A novel", "A bug report", "A database"], e: "User stories help teams understand user needs.", d: "hard" },
  { q: "What is a sprint in agile?", a: "A short, fixed period for completing work", wrong: ["Running fast", "A bug", "A deployment only"], e: "Sprints help teams deliver work in small steps.", d: "hard" },
];
const HTML_FACTS: Fact[] = [
  { q: "What does <!DOCTYPE html> tell the browser?", a: "This is an HTML5 document", wrong: ["This is a CSS file", "This is a Python script", "This is a database"], e: "DOCTYPE helps the browser use the right rules.", d: "easy" },
  { q: "Which tag holds the visible page content?", a: "<body>", wrong: ["<head>", "<meta>", "<title>"], e: "The body contains what users see on the page.", d: "easy" },
  { q: "Which tag contains page metadata like title?", a: "<head>", wrong: ["<body>", "<footer>", "<main>"], e: "The head holds metadata and links to resources.", d: "easy" },
  { q: "Which tag creates the largest heading?", a: "<h1>", wrong: ["<h6>", "<p>", "<head>"], e: "h1 is the top-level heading, h6 is the smallest.", d: "easy" },
  { q: "Which tag creates a paragraph?", a: "<p>", wrong: ["<para>", "<text>", "<pg>"], e: "The p tag defines a paragraph of text.", d: "easy" },
  { q: "Which tag creates a link?", a: "<a>", wrong: ["<link>", "<href>", "<url>"], e: "The anchor tag <a> creates hyperlinks.", d: "easy" },
  { q: "Which attribute sets the link destination?", a: "href", wrong: ["src", "alt", "link"], e: "href specifies where a link goes.", d: "easy" },
  { q: "Which tag shows an image?", a: "<img>", wrong: ["<image>", "<pic>", "<photo>"], e: "The img tag embeds an image.", d: "easy" },
  { q: "Which attribute provides image alternate text?", a: "alt", wrong: ["title", "src", "text"], e: "Alt text describes the image for accessibility.", d: "easy" },
  { q: "Which attribute gives the image file path?", a: "src", wrong: ["href", "alt", "path"], e: "src points to the image source.", d: "easy" },
  { q: "Which tag creates an unordered list?", a: "<ul>", wrong: ["<ol>", "<li>", "<list>"], e: "ul creates a bulleted list.", d: "easy" },
  { q: "Which tag creates an ordered list?", a: "<ol>", wrong: ["<ul>", "<li>", "<order>"], e: "ol creates a numbered list.", d: "easy" },
  { q: "Which tag creates a list item?", a: "<li>", wrong: ["<ul>", "<item>", "<ol>"], e: "li is used inside ul or ol.", d: "easy" },
  { q: "Which tag creates a line break?", a: "<br>", wrong: ["<lb>", "<break>", "<newline>"], e: "br inserts a single line break.", d: "easy" },
  { q: "Which tag makes text bold with importance?", a: "<strong>", wrong: ["<bld>", "<heavy>", "<dark>"], e: "strong indicates important bold text.", d: "normal" },
  { q: "Which tag emphasizes text?", a: "<em>", wrong: ["<i>", "<emph>", "<mark>"], e: "em emphasizes text, usually shown as italic.", d: "normal" },
  { q: "Which tag creates a table?", a: "<table>", wrong: ["<grid>", "<tbl>", "<data>"], e: "table creates tabular data structures.", d: "easy" },
  { q: "Which tag creates a table row?", a: "<tr>", wrong: ["<td>", "<th>", "<row>"], e: "tr defines a row in a table.", d: "normal" },
  { q: "Which tag creates a form?", a: "<form>", wrong: ["<input>", "<submit>", "<field>"], e: "form wraps input controls for user submission.", d: "easy" },
  { q: "Which tag creates an input field?", a: "<input>", wrong: ["<field>", "<textbox>", "<enter>"], e: "input creates many kinds of form controls.", d: "easy" },
  { q: "Which input type hides typed characters?", a: "password", wrong: ["text", "hidden", "secret"], e: "type='password' masks input characters.", d: "easy" },
  { q: "Which tag creates a multi-line text box?", a: "<textarea>", wrong: ["<input type='long'>", "<textbox>", "<multiline>"], e: "textarea allows multi-line text input.", d: "normal" },
  { q: "Which tag creates a dropdown list?", a: "<select>", wrong: ["<dropdown>", "<choice>", "<list>"], e: "select creates a drop-down with option tags.", d: "normal" },
  { q: "Which tag adds a clickable button?", a: "<button>", wrong: ["<btn>", "<click>", "<action>"], e: "button creates a clickable button.", d: "easy" },
  { q: "Which attribute uniquely identifies an element?", a: "id", wrong: ["class", "name", "type"], e: "id should be unique within the page.", d: "easy" },
  { q: "Which attribute groups elements for styling?", a: "class", wrong: ["id", "style", "group"], e: "class can be shared by multiple elements.", d: "easy" },
  { q: "Which tag is used for the page title in the browser tab?", a: "<title>", wrong: ["<h1>", "<name>", "<header>"], e: "title appears in the browser tab.", d: "easy" },
  { q: "Which semantic tag represents navigation links?", a: "<nav>", wrong: ["<menu>", "<navigate>", "<links>"], e: "nav is used for navigation sections.", d: "normal" },
  { q: "Which semantic tag represents the main content?", a: "<main>", wrong: ["<body>", "<section>", "<primary>"], e: "main holds the primary page content.", d: "normal" },
  { q: "Which semantic tag represents a page footer?", a: "<footer>", wrong: ["<bottom>", "<end>", "<foot>"], e: "footer usually contains closing info or links.", d: "easy" },
  { q: "Which semantic tag represents a page header?", a: "<header>", wrong: ["<top>", "<head>", "<heading>"], e: "header contains introductory content.", d: "easy" },
  { q: "Which tag is a generic block container?", a: "<div>", wrong: ["<span>", "<box>", "<block>"], e: "div is a generic block-level container.", d: "easy" },
  { q: "Which tag is a generic inline container?", a: "<span>", wrong: ["<div>", "<inline>", "<small>"], e: "span is a generic inline container.", d: "normal" },
  { q: "Which HTML attribute makes an input required?", a: "required", wrong: ["must", "needed", "validate"], e: "required prevents submitting empty input.", d: "easy" },
  { q: "Which attribute gives a hint inside an input?", a: "placeholder", wrong: ["hint", "label", "value"], e: "placeholder shows example text before typing.", d: "easy" },
  { q: "What does the lang attribute in <html lang='en'> do?", a: "Declares the page language", wrong: ["Changes font", "Translates automatically", "Sets country flag"], e: "lang helps browsers and screen readers.", d: "normal" },
  { q: "Which input type creates a checkbox?", a: "checkbox", wrong: ["check", "box", "tick"], e: "Checkboxes use input with type checkbox.", d: "easy" },
  { q: "Which tag is used for an HTML comment?", a: "<!-- comment -->", wrong: ["// comment", "/* comment */", "# comment"], e: "HTML comments use <!-- -->.", d: "easy" },
  { q: "Which tag defines a label for an input?", a: "<label>", wrong: ["<caption>", "<name>", "<text>"], e: "label improves accessibility and click area.", d: "easy" },
  { q: "Which attribute connects a label to an input?", a: "for", wrong: ["id", "link", "to"], e: "label's for matches the input's id.", d: "normal" },
  { q: "Which element is used to include JavaScript?", a: "<script>", wrong: ["<js>", "<javascript>", "<code>"], e: "script loads or contains JavaScript.", d: "easy" },
  { q: "Which element is used to include external CSS?", a: "<link rel=\"stylesheet\">", wrong: ["<style src='...'>", "<css>", "<script>"], e: "link rel stylesheet connects an external CSS file.", d: "normal" },
  { q: "Which input type is used for file uploads?", a: "file", wrong: ["upload", "doc", "attach"], e: "type='file' lets users choose files.", d: "easy" },
  { q: "What is a semantic HTML element?", a: "An element that clearly describes its meaning", wrong: ["An element with no meaning", "An element only for styling", "A hidden element"], e: "Semantic tags like header, nav, and main describe purpose.", d: "normal" },
  { q: "Which element is non-semantic?", a: "<div>", wrong: ["<header>", "<footer>", "<nav>"], e: "div has no specific meaning by itself.", d: "easy" },
  { q: "Which attribute should be unique on a page?", a: "id", wrong: ["class", "style", "data-name"], e: "IDs must be unique; classes can repeat.", d: "easy" },
  { q: "What does the iframe tag do?", a: "Embeds another page inside the current page", wrong: ["Creates an image frame", "Makes text italic", "Adds a footer"], e: "iframe embeds another HTML document.", d: "hard" },
  { q: "Which tag shows progress?", a: "<progress>", wrong: ["<meter>", "<bar>", "<loading>"], e: "progress represents task completion.", d: "hard" },
  { q: "Which attribute opens a link in a new tab?", a: "target=\"_blank\"", wrong: ["new=\"tab\"", "open=\"new\"", "href=\"_blank\""], e: "target='_blank' opens the link in a new tab/window.", d: "normal" },
  { q: "Which tag embeds a video?", a: "<video>", wrong: ["<media>", "<movie>", "<play>"], e: "video embeds video content.", d: "normal" },
];

const CSS_FACTS: Fact[] = [
  { q: "What does CSS stand for?", a: "Cascading Style Sheets", wrong: ["Computer Style System", "Creative Style Syntax", "Color Sheet Setup"], e: "CSS styles how HTML elements look.", d: "easy" },
  { q: "Which property changes text color?", a: "color", wrong: ["font-color", "text-color", "foreground"], e: "The color property sets text color.", d: "easy" },
  { q: "Which property changes background color?", a: "background-color", wrong: ["bgcolor", "color-background", "back-color"], e: "background-color sets the background.", d: "easy" },
  { q: "Which property changes font size?", a: "font-size", wrong: ["text-size", "size", "font-style"], e: "font-size controls text size.", d: "easy" },
  { q: "Which property makes text bold?", a: "font-weight", wrong: ["text-bold", "bold", "font-style"], e: "font-weight: bold makes text bold.", d: "easy" },
  { q: "Which property centers text?", a: "text-align: center", wrong: ["align: center", "font-align: center", "center-text: true"], e: "text-align controls horizontal text alignment.", d: "easy" },
  { q: "How do you select an element by id in CSS?", a: "#idName", wrong: [".idName", "idName", "*idName"], e: "# selects by id.", d: "easy" },
  { q: "How do you select elements by class in CSS?", a: ".className", wrong: ["#className", "className", "@className"], e: ". selects by class.", d: "easy" },
  { q: "Which property adds space inside an element's border?", a: "padding", wrong: ["margin", "spacing", "border-space"], e: "Padding is inside space; margin is outside.", d: "easy" },
  { q: "Which property adds space outside an element's border?", a: "margin", wrong: ["padding", "gap-out", "outer-space"], e: "Margin creates space outside the element.", d: "easy" },
  { q: "Which property adds a border?", a: "border", wrong: ["outline-only", "edge", "frame"], e: "border sets border width, style, and color.", d: "easy" },
  { q: "Which property rounds corners?", a: "border-radius", wrong: ["corner-radius", "round", "border-curve"], e: "border-radius rounds element corners.", d: "easy" },
  { q: "Which display value enables Flexbox?", a: "flex", wrong: ["grid", "block", "inline-flexbox"], e: "display: flex creates a flex container.", d: "normal" },
  { q: "Which display value enables Grid?", a: "grid", wrong: ["flex", "table", "columns"], e: "display: grid creates a grid container.", d: "normal" },
  { q: "Which property controls Flexbox main-axis alignment?", a: "justify-content", wrong: ["align-items", "flex-align", "content-align"], e: "justify-content aligns along the main axis.", d: "normal" },
  { q: "Which property controls Flexbox cross-axis alignment?", a: "align-items", wrong: ["justify-content", "cross-align", "item-align"], e: "align-items aligns along the cross axis.", d: "normal" },
  { q: "Which unit is relative to the root font size?", a: "rem", wrong: ["px", "%root", "pt"], e: "rem is based on the root element font size.", d: "normal" },
  { q: "Which property removes an element from layout?", a: "display: none", wrong: ["visibility: hidden", "opacity: 0", "transparent: true"], e: "display none removes the element from layout flow.", d: "normal" },
  { q: "Which property changes transparency?", a: "opacity", wrong: ["transparent", "alpha", "visibility"], e: "opacity ranges from 0 to 1.", d: "easy" },
  { q: "Which property adds shadow to a box?", a: "box-shadow", wrong: ["border-shadow", "div-shadow", "shadow-box-only"], e: "box-shadow adds shadow around elements.", d: "normal" },
  { q: "Which property is used for smooth state changes?", a: "transition", wrong: ["animation-only", "transform-only", "smooth"], e: "transition animates property changes.", d: "normal" },
  { q: "Which property moves, scales, or rotates elements?", a: "transform", wrong: ["transition", "translate-property", "motion"], e: "transform applies visual transformations.", d: "normal" },
  { q: "Which position value positions relative to viewport?", a: "fixed", wrong: ["absolute", "sticky", "relative"], e: "fixed stays in place when scrolling.", d: "hard" },
  { q: "Which property controls stacking order?", a: "z-index", wrong: ["stack", "layer", "order-z"], e: "z-index controls which overlapping element is on top.", d: "hard" },
  { q: "What is a media query used for?", a: "Applying styles based on screen size or device features", wrong: ["Playing media", "Querying databases", "Loading images"], e: "Media queries enable responsive design.", d: "normal" },
  { q: "Which pseudo-class styles an element on mouse hover?", a: ":hover", wrong: [":mouse", ":over", ":focus-hover"], e: ":hover applies when the pointer is over an element.", d: "easy" },
  { q: "Which property sets space between flex/grid items?", a: "gap", wrong: ["spacing", "margin-between", "item-space"], e: "gap adds spacing between items.", d: "normal" },
  { q: "Which value makes a background image cover the area?", a: "cover", wrong: ["contain", "fill-all", "stretch"], e: "cover scales image to fill the container.", d: "normal" },
  { q: "Which property controls text decoration like underline?", a: "text-decoration", wrong: ["font-decoration", "underline", "text-line"], e: "text-decoration can add underline, line-through, etc.", d: "easy" },
  { q: "Which selector selects all elements?", a: "*", wrong: ["all", "#all", "."], e: "The universal selector * matches every element.", d: "easy" },
  { q: "Which position value is default?", a: "static", wrong: ["relative", "absolute", "fixed"], e: "static is the default positioning.", d: "normal" },
  { q: "Which property controls overflow content?", a: "overflow", wrong: ["extra", "content-flow", "outside"], e: "overflow can hide, scroll, or show overflowing content.", d: "normal" },
  { q: "Which CSS feature is used for animations with keyframes?", a: "@keyframes", wrong: ["@animate", "@motion", "@frames"], e: "@keyframes defines animation steps.", d: "hard" },
  { q: "Which property controls flex wrapping?", a: "flex-wrap", wrong: ["wrap-flex", "flex-flow-only", "item-wrap"], e: "flex-wrap allows items to wrap onto new lines.", d: "normal" },
  { q: "Which property sets grid columns?", a: "grid-template-columns", wrong: ["grid-columns", "columns-grid", "template-cols-only"], e: "grid-template-columns defines column tracks.", d: "hard" },
  { q: "How do you make a site responsive?", a: "Use flexible layouts and media queries", wrong: ["Use fixed pixel widths only", "Disable mobile", "Use only images"], e: "Responsive design adapts to screen sizes.", d: "normal" },
  { q: "Which is the CSS box model order from inside out?", a: "content, padding, border, margin", wrong: ["margin, border, padding, content", "padding, content, border, margin", "border, margin, padding, content"], e: "The box model describes spacing around content.", d: "normal" },
  { q: "Which property sets the background image?", a: "background-image", wrong: ["image-background", "bg-img-property", "picture"], e: "background-image sets an image behind content.", d: "easy" },
  { q: "Which value of position sticks after scrolling to a threshold?", a: "sticky", wrong: ["fixed", "absolute", "relative"], e: "sticky behaves like relative until a threshold, then sticks.", d: "hard" },
  { q: "Which property sets text to uppercase?", a: "text-transform: uppercase", wrong: ["font-case: upper", "uppercase: true", "text-case: up"], e: "text-transform changes letter casing.", d: "easy" },
  { q: "Which property changes the mouse cursor?", a: "cursor", wrong: ["mouse", "pointer-style", "hover-cursor"], e: "cursor sets the mouse pointer appearance.", d: "easy" },
  { q: "Which property controls line spacing?", a: "line-height", wrong: ["text-spacing", "line-gap", "font-height-only"], e: "line-height sets the height of text lines.", d: "normal" },
  { q: "Which property creates a grid container?", a: "display: grid", wrong: ["display: flexgrid", "grid: true", "layout: grid"], e: "Grid layout starts with display: grid.", d: "normal" },
  { q: "Which property controls column gap in grid/flex?", a: "gap", wrong: ["column-space", "spacing", "grid-gap-only-old"], e: "gap works in modern flex and grid layouts.", d: "normal" },
  { q: "Which property sets element max width?", a: "max-width", wrong: ["width-max", "maximum-width", "limit"], e: "max-width limits how wide an element can grow.", d: "normal" },
  { q: "Which pseudo-class styles the first child?", a: ":first-child", wrong: [":child-first", ":first", ":start-child"], e: ":first-child targets the first element among siblings.", d: "hard" },
  { q: "Which property sets an image to fit its box nicely?", a: "object-fit: cover", wrong: ["image-fit: cover", "fit: cover", "background-fit: cover"], e: "object-fit controls replaced element sizing.", d: "hard" },
  { q: "Which color format includes alpha transparency?", a: "rgba()", wrong: ["rgb()", "hex-only", "cmyk()"], e: "rgba adds an alpha channel for opacity.", d: "normal" },
  { q: "Which property makes a flex container arrange items vertically?", a: "flex-direction: column", wrong: ["flex-column: true", "direction: down", "align: column"], e: "flex-direction controls main axis direction.", d: "easy" },
  { q: "Which property hides overflowed content?", a: "overflow: hidden", wrong: ["display: hidden", "visibility: overflow", "clip: hidden-only"], e: "overflow hidden clips overflowing content.", d: "easy" },
];

const JS_FACTS: Fact[] = [
  { q: "Which keyword declares a variable that can change?", a: "let", wrong: ["const", "fixed", "define"], e: "let creates a reassignable block-scoped variable.", d: "easy" },
  { q: "Which keyword declares a constant variable?", a: "const", wrong: ["let", "constant", "static"], e: "const variables cannot be reassigned.", d: "easy" },
  { q: "Which symbol is used for single-line comments in JavaScript?", a: "//", wrong: ["<!-- -->", "#", "/* */ only"], e: "// starts a single-line comment.", d: "easy" },
  { q: "Which data type is true or false?", a: "Boolean", wrong: ["String", "Number", "Array"], e: "Booleans represent true/false values.", d: "easy" },
  { q: "Which method prints to the browser console?", a: "console.log()", wrong: ["print()", "echo()", "log.console()"], e: "console.log outputs messages for debugging.", d: "easy" },
  { q: "Which operator checks both value and type?", a: "===", wrong: ["==", "=", "!="], e: "=== is strict equality in JavaScript.", d: "normal" },
  { q: "How do you write a function in JavaScript?", a: "function myFunc() {}", wrong: ["def myFunc()", "func myFunc()", "function:myFunc"], e: "Functions are declared with function keyword or arrow syntax.", d: "easy" },
  { q: "Which method adds an item to the end of an array?", a: "push()", wrong: ["pop()", "shift()", "add()"], e: "push adds to the end; pop removes from the end.", d: "easy" },
  { q: "Which method removes the last item from an array?", a: "pop()", wrong: ["push()", "shift()", "removeLast()"], e: "pop removes and returns the last element.", d: "easy" },
  { q: "Which loop repeats a known number of times?", a: "for loop", wrong: ["if statement", "switch", "try"], e: "for loops are common for counted repetition.", d: "easy" },
  { q: "What does DOM stand for?", a: "Document Object Model", wrong: ["Data Object Method", "Document Order Map", "Digital Object Model"], e: "The DOM represents the page as objects JavaScript can change.", d: "normal" },
  { q: "Which method selects an element by id?", a: "document.getElementById()", wrong: ["document.queryId()", "document.getElement()", "document.id()"], e: "getElementById finds an element by its id.", d: "easy" },
  { q: "Which method selects the first matching CSS selector?", a: "document.querySelector()", wrong: ["document.getElementById()", "document.find()", "document.select()"], e: "querySelector uses CSS selector syntax.", d: "normal" },
  { q: "Which event happens when a user clicks an element?", a: "click", wrong: ["hover", "press", "tapOnly"], e: "The click event fires on click/tap activation.", d: "easy" },
  { q: "What is an array?", a: "A list-like structure that stores multiple values", wrong: ["A single string", "A function only", "A CSS rule"], e: "Arrays hold ordered collections of values.", d: "easy" },
  { q: "What is an object in JavaScript?", a: "A collection of key-value pairs", wrong: ["A loop", "A number", "A CSS class"], e: "Objects store related data as properties.", d: "easy" },
  { q: "Which keyword creates a conditional branch?", a: "if", wrong: ["for", "loop", "def"], e: "if runs code when a condition is true.", d: "easy" },
  { q: "What does JSON.parse() do?", a: "Converts JSON text into a JavaScript value", wrong: ["Converts object to JSON text", "Deletes JSON", "Validates HTML"], e: "parse reads JSON text into objects/values.", d: "normal" },
  { q: "What does JSON.stringify() do?", a: "Converts a JavaScript value into JSON text", wrong: ["Parses JSON text", "Creates an array", "Sends HTTP request"], e: "stringify turns objects into JSON strings.", d: "normal" },
  { q: "What is a Promise?", a: "An object representing a future async result", wrong: ["A guaranteed value now", "A loop", "A DOM element"], e: "Promises handle asynchronous operations.", d: "hard" },
  { q: "Which keywords are used with async code?", a: "async and await", wrong: ["wait and run", "sync and await", "async and pause"], e: "async/await makes Promise code easier to read.", d: "hard" },
  { q: "What does addEventListener do?", a: "Attaches a function to run when an event happens", wrong: ["Creates HTML", "Styles an element", "Loads a database"], e: "It listens for events like clicks or input.", d: "normal" },
  { q: "Which array method creates a new array by transforming items?", a: "map()", wrong: ["forEach()", "filter()", "reduce()"], e: "map returns a new transformed array.", d: "normal" },
  { q: "Which array method keeps items that pass a test?", a: "filter()", wrong: ["map()", "push()", "sort()"], e: "filter returns items where the condition is true.", d: "normal" },
  { q: "Which value means intentionally empty?", a: "null", wrong: ["undefined", "0", "emptyStringOnly"], e: "null is an intentional absence of value.", d: "normal" },
  { q: "Which value usually means a variable was declared but not assigned?", a: "undefined", wrong: ["null", "false", "NaN"], e: "undefined is the default unassigned value.", d: "normal" },
  { q: "What is template literal syntax?", a: "Backticks with ${} for embedded expressions", wrong: ["Quotes with {{}}", "Backticks with %%", "Single quotes only"], e: "Template literals make string interpolation easy.", d: "normal" },
  { q: "What is an arrow function?", a: "A shorter function syntax using =>", wrong: ["A function that draws arrows", "A loop", "A class method only"], e: "Arrow functions provide concise syntax.", d: "normal" },
  { q: "Which statement handles errors?", a: "try...catch", wrong: ["if...error", "catch...try", "error...handle"], e: "try/catch handles runtime errors gracefully.", d: "hard" },
  { q: "Which keyword stops a loop?", a: "break", wrong: ["stop", "exitloop", "end"], e: "break exits the current loop/switch.", d: "easy" },
  { q: "Which keyword skips to the next loop iteration?", a: "continue", wrong: ["skip", "next", "pass"], e: "continue moves to the next iteration.", d: "normal" },
  { q: "What does Math.random() return?", a: "A number from 0 up to but not including 1", wrong: ["A number from 1 to 10", "A random integer only", "A random string"], e: "Math.random() gives a floating-point value in [0,1).", d: "normal" },
  { q: "Which method joins array items into a string?", a: "join()", wrong: ["split()", "concat()", "merge()"], e: "join combines array elements with a separator.", d: "normal" },
  { q: "Which method splits a string into an array?", a: "split()", wrong: ["join()", "slice()", "divide()"], e: "split separates a string by a delimiter.", d: "normal" },
  { q: "What is localStorage?", a: "Browser storage that persists across page reloads", wrong: ["Server database", "Temporary RAM only", "A cookie only"], e: "localStorage stores key/value string data in the browser.", d: "normal" },
  { q: "Which operator means logical AND?", a: "&&", wrong: ["||", "!", "&|"], e: "&& is true only when both sides are true.", d: "easy" },
  { q: "Which operator means logical OR?", a: "||", wrong: ["&&", "!!", "|&"], e: "|| is true when at least one side is true.", d: "easy" },
  { q: "Which operator negates a boolean?", a: "!", wrong: ["not", "~", "-"], e: "! flips true to false and false to true.", d: "easy" },
  { q: "What is scope?", a: "Where a variable can be accessed", wrong: ["How fast code runs", "A CSS property", "A function name"], e: "Scope determines variable visibility.", d: "normal" },
  { q: "What is destructuring?", a: "Extracting values from arrays/objects into variables", wrong: ["Deleting objects", "Breaking code", "Sorting arrays"], e: "Destructuring makes code concise.", d: "hard" },
  { q: "What is the spread operator?", a: "...", wrong: ["***", "->", "::"], e: "... expands arrays/objects in many contexts.", d: "hard" },
  { q: "Which method runs code after a delay?", a: "setTimeout()", wrong: ["setDelay()", "wait()", "sleep()"], e: "setTimeout schedules a callback after milliseconds.", d: "normal" },
  { q: "Which method runs code repeatedly at intervals?", a: "setInterval()", wrong: ["setRepeat()", "loopTimer()", "interval()"], e: "setInterval calls a function repeatedly.", d: "normal" },
  { q: "What is a callback function?", a: "A function passed to another function to run later", wrong: ["A function that calls itself only", "A return value", "A CSS class"], e: "Callbacks are common in events and async code.", d: "hard" },
  { q: "Which array method checks if all items pass a test?", a: "every()", wrong: ["some()", "filter()", "map()"], e: "every returns true only if all elements match.", d: "hard" },
  { q: "Which array method checks if at least one item passes a test?", a: "some()", wrong: ["every()", "find()", "includes()"], e: "some returns true if any element matches.", d: "hard" },
  { q: "What is the result of typeof 'hello'?", a: "string", wrong: ["text", "word", "StringObject"], e: "typeof returns 'string' for string values.", d: "easy" },
  { q: "What is the result of typeof 42?", a: "number", wrong: ["int", "digit", "NumberObject"], e: "typeof returns 'number' for numeric values.", d: "easy" },
  { q: "Which keyword creates a class?", a: "class", wrong: ["struct", "object", "type"], e: "class defines a blueprint for objects.", d: "normal" },
  { q: "What does 'return' do in a function?", a: "Sends a value back from the function", wrong: ["Stops the computer", "Prints a value", "Creates a variable"], e: "return ends function execution and provides a value.", d: "easy" },
];


const REACT_FACTS: Fact[] = [
  { q: "What is React?", a: "A JavaScript library for building user interfaces", wrong: ["A database", "A CSS framework", "A web server"], e: "React helps build UI with components.", d: "easy" },
  { q: "What is a React component?", a: "A reusable piece of UI", wrong: ["A database table", "A CSS file", "A server route"], e: "Components are building blocks in React apps.", d: "easy" },
  { q: "What is JSX?", a: "A syntax that looks like HTML inside JavaScript", wrong: ["A database query", "A CSS preprocessor", "A server language"], e: "JSX lets you write UI structure in React code.", d: "easy" },
  { q: "What are props in React?", a: "Inputs passed to a component", wrong: ["Component styles", "Database records", "Server ports"], e: "Props let parent components send data to children.", d: "easy" },
  { q: "What is state in React?", a: "Data that can change over time in a component", wrong: ["A CSS class", "A file path", "A server log"], e: "State lets components remember and update information.", d: "easy" },
  { q: "Which hook manages state in a function component?", a: "useState", wrong: ["useEffect", "useRef", "useMemo"], e: "useState returns a state value and setter.", d: "easy" },
  { q: "Which hook runs side effects?", a: "useEffect", wrong: ["useState", "useProps", "useClass"], e: "useEffect runs after render for effects like fetching or timers.", d: "normal" },
  { q: "What should React list items have?", a: "A unique key prop", wrong: ["A style prop", "An id attribute only", "A className always"], e: "Keys help React track list items efficiently.", d: "normal" },
  { q: "What is a hook in React?", a: "A special function that lets components use React features", wrong: ["A CSS selector", "A database connection", "A route"], e: "Hooks like useState and useEffect add features to function components.", d: "normal" },
  { q: "Can props be changed by the child component?", a: "No, props are read-only", wrong: ["Yes, always", "Only in class components", "Only with CSS"], e: "Props should be treated as immutable inputs.", d: "normal" },
  { q: "What does useRef commonly store?", a: "A mutable value or DOM reference that doesn't cause re-render", wrong: ["Component CSS", "Database rows", "Route paths"], e: "useRef keeps a .current value across renders.", d: "hard" },
  { q: "What is conditional rendering?", a: "Showing different UI based on a condition", wrong: ["Rendering on server only", "Rendering CSS only", "Rendering once forever"], e: "You can use if statements or ternaries to show UI conditionally.", d: "easy" },
  { q: "What is a controlled input?", a: "An input whose value is controlled by React state", wrong: ["An input with no value", "An input only in HTML", "A disabled input"], e: "Controlled inputs store their value in state.", d: "hard" },
  { q: "What does lifting state up mean?", a: "Moving state to a common parent component", wrong: ["Deleting state", "Moving state to CSS", "Storing state in database"], e: "Lifting state up lets siblings share data.", d: "hard" },
  { q: "What is useContext used for?", a: "Accessing shared data without prop drilling", wrong: ["Fetching CSS", "Creating routes", "Sorting arrays"], e: "useContext reads values from a React Context.", d: "hard" },
  { q: "What happens when state changes?", a: "React re-renders the component", wrong: ["The page reloads fully", "Nothing happens", "CSS is deleted"], e: "State updates trigger re-renders.", d: "easy" },
  { q: "What is a fragment in React?", a: "A wrapper that groups elements without adding extra DOM node", wrong: ["A broken component", "A CSS fragment", "A database piece"], e: "Fragments use <>...</> or <React.Fragment>.", d: "normal" },
  { q: "How do you handle a button click in React?", a: "Use the onClick prop", wrong: ["Use click()", "Use onPressHTML", "Use handleMouseOnly"], e: "onClick takes a function to run on click.", d: "easy" },
  { q: "What is the virtual DOM?", a: "A lightweight representation of the UI used by React", wrong: ["A real browser", "A server", "A database"], e: "React uses it to update efficiently.", d: "hard" },
  { q: "What is Next.js?", a: "A React framework for building web apps", wrong: ["A database", "A CSS language", "A Python library"], e: "Next.js adds routing, SSR, and more to React.", d: "normal" },
  { q: "What is prop drilling?", a: "Passing props through many layers of components", wrong: ["Creating holes in UI", "Drilling into database", "Styling components"], e: "Context can help avoid excessive prop drilling.", d: "hard" },
  { q: "What does useMemo help with?", a: "Memoizing expensive calculations", wrong: ["Handling clicks", "Creating routes", "Fetching images"], e: "useMemo caches a computed value until dependencies change.", d: "hard" },
  { q: "What is a single-page application (SPA)?", a: "An app that updates views without full page reloads", wrong: ["An app with one button", "A single HTML file only", "A server-only app"], e: "React is often used to build SPAs.", d: "normal" },
  { q: "What is the children prop?", a: "Content passed between a component's opening and closing tags", wrong: ["A list of child databases", "Component age", "CSS children only"], e: "children lets components wrap other content.", d: "normal" },
  { q: "What does 'render' mean in React?", a: "Produce UI from components and state", wrong: ["Delete UI", "Save to database", "Compile CSS"], e: "Rendering turns component logic into visible UI.", d: "easy" },
  { q: "What is client-side rendering?", a: "Rendering UI in the browser using JavaScript", wrong: ["Rendering only on server", "Rendering images only", "Rendering CSS files"], e: "CSR builds UI in the user's browser.", d: "hard" },
  { q: "What is server-side rendering?", a: "Rendering HTML on the server before sending to browser", wrong: ["Rendering in database", "Rendering only CSS", "Rendering after uninstall"], e: "SSR can improve initial load and SEO.", d: "hard" },
  { q: "What does e.preventDefault() do in a form submit?", a: "Stops the browser's default page reload submit", wrong: ["Submits twice", "Deletes the form", "Sends email"], e: "Preventing default lets React handle submission.", d: "normal" },
  { q: "What does map() often do in React?", a: "Render a list of elements from data", wrong: ["Fetch data", "Style elements", "Create routes"], e: "Mapping arrays to JSX is a common pattern.", d: "easy" },
  { q: "What is 'use client' in Next.js?", a: "Marks a component to run in the browser", wrong: ["Runs only on server", "Imports CSS", "Creates a database"], e: "Client components can use hooks and browser APIs.", d: "hard" },
  { q: "What is a server component in Next.js?", a: "A component rendered on the server by default", wrong: ["A browser-only component", "A CSS file", "A database"], e: "Server components can reduce client JavaScript.", d: "hard" },
  { q: "What is a custom hook?", a: "A reusable function that uses React hooks", wrong: ["A CSS hook", "A class component", "A server hook only"], e: "Custom hooks usually start with use.", d: "normal" },
  { q: "What is a loading state?", a: "UI state showing data is being fetched", wrong: ["A CSS file", "A database", "A finished state"], e: "Loading states improve user experience.", d: "easy" },
  { q: "What is useCallback used for?", a: "Memoizing a function reference", wrong: ["Calling APIs", "Creating state", "Styling elements"], e: "useCallback helps keep function identity stable.", d: "hard" },
  { q: "What does React.memo do?", a: "Skips re-rendering when props haven't changed", wrong: ["Memoizes numbers", "Stores in database", "Handles events"], e: "React.memo is a performance optimization.", d: "hard" },
  { q: "What is a controlled component in forms?", a: "A form element controlled by React state", wrong: ["A component with no state", "A hidden component", "A server component"], e: "The value comes from state and updates via events.", d: "normal" },
  { q: "What is useEffect cleanup for?", a: "Removing timers/listeners before unmount or next effect", wrong: ["Deleting files", "Clearing CSS", "Resetting database"], e: "Cleanup prevents memory leaks.", d: "hard" },
  { q: "What is a key prop used for?", a: "Helping React identify list items", wrong: ["Styling items", "Adding click events", "Storing passwords"], e: "Keys should be stable and unique.", d: "normal" },
  { q: "What is component composition?", a: "Building UIs by combining smaller components", wrong: ["Writing CSS", "Combining databases", "Deleting components"], e: "Composition makes UIs reusable.", d: "normal" },
  { q: "What is Next.js App Router?", a: "A file-system based router in the app directory", wrong: ["A database router", "A CSS router", "A network cable"], e: "Folders and files define routes in App Router.", d: "normal" },
  { q: "What is hydration?", a: "Attaching React to server-rendered HTML", wrong: ["Adding water", "Loading images", "Deleting state"], e: "Hydration makes SSR HTML interactive.", d: "hard" },
  { q: "What is a React hook rule?", a: "Call hooks at the top level of components/hooks", wrong: ["Call hooks inside loops only", "Call hooks in CSS", "Call hooks in HTML"], e: "Hook rules keep render behavior predictable.", d: "hard" },
  { q: "What does useState return?", a: "A state value and a setter function", wrong: ["Only a value", "Only a function", "A CSS class"], e: "Example: const [count, setCount] = useState(0).", d: "easy" },
  { q: "What is an event handler?", a: "A function that runs in response to an event", wrong: ["A CSS file", "A database", "A route"], e: "onClick handlers respond to clicks.", d: "easy" },
  { q: "What is a ternary in JSX often used for?", a: "Choosing between two UI outputs", wrong: ["Looping", "Importing", "Defining state"], e: "condition ? <A/> : <B/>.", d: "normal" },
  { q: "What is React DevTools?", a: "Browser tools for inspecting React components", wrong: ["A database", "A CSS framework", "A Node server"], e: "DevTools help debug component props and state.", d: "normal" },
  { q: "What is a pure component/render?", a: "Same inputs produce same output without side effects", wrong: ["A component with random output", "A component that changes DB", "A CSS-only component"], e: "Pure rendering is predictable.", d: "hard" },
  { q: "What is the default behavior of a form submit in browser?", a: "It reloads/navigates the page", wrong: ["It does nothing", "It opens DevTools", "It deletes state"], e: "React apps often preventDefault.", d: "normal" },
  { q: "What is a React list?", a: "Multiple elements rendered from an array", wrong: ["A CSS list only", "A database table", "A single element"], e: "Use map to render lists.", d: "easy" },
  { q: "What is state batching?", a: "React groups multiple state updates for efficiency", wrong: ["Deleting state", "Sending state to server", "Making state slower"], e: "Batching reduces unnecessary renders.", d: "hard" },
];

const NODE_FACTS: Fact[] = [
  { q: "What is Node.js?", a: "A runtime that runs JavaScript outside the browser", wrong: ["A browser", "A database", "A CSS framework"], e: "Node.js lets you use JavaScript on servers and tools.", d: "easy" },
  { q: "What does npm stand for?", a: "Node Package Manager", wrong: ["New Project Maker", "Node Program Module", "Network Page Manager"], e: "npm manages JavaScript packages.", d: "easy" },
  { q: "Which file lists Node project dependencies?", a: "package.json", wrong: ["node.txt", "deps.json", "server.js"], e: "package.json describes scripts, dependencies, and metadata.", d: "easy" },
  { q: "Which command installs dependencies from package.json?", a: "npm install", wrong: ["npm run", "node install", "npm start only"], e: "npm install downloads dependencies.", d: "easy" },
  { q: "Which command runs a script named dev?", a: "npm run dev", wrong: ["node dev", "npm dev", "run dev"], e: "npm run executes scripts from package.json.", d: "easy" },
  { q: "What is Express?", a: "A popular Node.js web framework", wrong: ["A database", "A frontend library", "A Python framework"], e: "Express helps build servers and APIs.", d: "normal" },
  { q: "What is a route in a server?", a: "A URL path handled by server code", wrong: ["A CSS class", "A database row", "A file extension"], e: "Routes map requests to handlers.", d: "easy" },
  { q: "What is middleware in Express?", a: "A function that runs during request handling", wrong: ["A database", "A frontend component", "A CSS file"], e: "Middleware can log, parse, authenticate, or modify requests.", d: "hard" },
  { q: "What is an environment variable?", a: "A config value stored outside code", wrong: ["A CSS variable only", "A database table", "A browser tab"], e: "Environment variables configure apps.", d: "normal" },
  { q: "Which object gives access to environment variables in Node?", a: "process.env", wrong: ["window.env", "node.env", "env.process"], e: "process.env contains environment variables.", d: "normal" },
  { q: "Which HTTP method is commonly used to get data?", a: "GET", wrong: ["POST", "DELETE", "PATCH"], e: "GET requests retrieve data.", d: "easy" },
  { q: "Which HTTP method is commonly used to create data?", a: "POST", wrong: ["GET", "READ", "FETCH"], e: "POST often creates new resources.", d: "easy" },
  { q: "What is JSON used for in APIs?", a: "Sending structured data", wrong: ["Styling pages", "Creating servers", "Compiling code"], e: "APIs commonly send and receive JSON.", d: "easy" },
  { q: "What is a port number?", a: "A number identifying a network service on a machine", wrong: ["A password", "A file path", "A database row"], e: "Servers listen on ports like 3000.", d: "normal" },
  { q: "What is localhost:3000?", a: "A local server running on port 3000", wrong: ["A public website", "A database", "A CSS file"], e: "Localhost points to your own machine.", d: "easy" },
  { q: "Which module is used for file system operations in Node?", a: "fs", wrong: ["http", "path", "os"], e: "The fs module reads and writes files.", d: "normal" },
  { q: "Which module can create HTTP servers in Node?", a: "http", wrong: ["fs", "net-only", "url-only"], e: "Node's http module can create web servers.", d: "normal" },
  { q: "What is CORS?", a: "A browser security mechanism for cross-origin requests", wrong: ["A database", "A CSS framework", "A Node module only"], e: "CORS controls which origins can access resources.", d: "hard" },
  { q: "What is authentication?", a: "Verifying who a user is", wrong: ["Checking page style", "Saving files", "Compiling code"], e: "Authentication confirms identity.", d: "normal" },
  { q: "What is authorization?", a: "Checking what a user is allowed to do", wrong: ["Checking who user is", "Logging errors", "Loading CSS"], e: "Authorization happens after authentication.", d: "normal" },
  { q: "What is a status code 404?", a: "Not Found", wrong: ["OK", "Unauthorized", "Server Error"], e: "404 means the resource was not found.", d: "easy" },
  { q: "What is a status code 500?", a: "Internal Server Error", wrong: ["Success", "Not Found", "Created"], e: "500 indicates a server-side error.", d: "easy" },
  { q: "What is a status code 200?", a: "OK / Success", wrong: ["Not Found", "Forbidden", "Bad Request"], e: "200 means the request succeeded.", d: "easy" },
  { q: "What is a request body?", a: "Data sent by the client in a request", wrong: ["The URL only", "The server response", "A CSS file"], e: "POST/PUT requests often include a body.", d: "normal" },
  { q: "What does app.listen() do in Express?", a: "Starts the server on a port", wrong: ["Stops server", "Connects database", "Renders CSS"], e: "listen begins accepting requests.", d: "easy" },
  { q: "What is req.params used for?", a: "Reading route parameters from the URL", wrong: ["Reading CSS", "Reading database password", "Reading files"], e: "Route params capture values like /users/:id.", d: "hard" },
  { q: "What is req.query used for?", a: "Reading query string values from URL", wrong: ["Reading body only", "Reading cookies only", "Reading files"], e: "Query params come after ? in URL.", d: "hard" },
  { q: "What is logging?", a: "Recording information about app behavior", wrong: ["Deleting files", "Styling UI", "Encrypting data"], e: "Logs help debug and monitor servers.", d: "easy" },
  { q: "What is an API key?", a: "A secret/token used to identify or authorize API use", wrong: ["A CSS keyframe", "A database row", "A keyboard key"], e: "API keys should be kept secret.", d: "normal" },
  { q: "Why should secrets not be committed to git?", a: "They can be exposed and abused", wrong: ["They make code faster", "Git cannot store text", "They improve CSS"], e: "Secrets should be stored safely, e.g. env vars.", d: "normal" },
  { q: "What is CRUD?", a: "Create, Read, Update, Delete", wrong: ["Copy, Run, Upload, Deploy", "Create, Render, Use, Debug", "Code, Review, Undo, Delete"], e: "CRUD describes common data operations.", d: "normal" },
  { q: "What is nodemon used for?", a: "Restarting Node server automatically during development", wrong: ["Database backups", "CSS compiling", "Testing browser"], e: "nodemon watches files and restarts the server.", d: "normal" },
  { q: "What is a dependency?", a: "A package your project needs", wrong: ["A bug", "A server port", "A file comment"], e: "Dependencies are listed in package.json.", d: "easy" },
  { q: "What is a devDependency?", a: "A package needed only during development", wrong: ["A production database", "A runtime server", "A user account"], e: "DevDependencies are for development tools.", d: "normal" },
  { q: "What is package-lock.json for?", a: "Locking exact dependency versions", wrong: ["Storing passwords", "Running server", "Styling app"], e: "It helps installs be consistent.", d: "hard" },
  { q: "What does express.json() do?", a: "Parses JSON request bodies", wrong: ["Creates JSON files", "Sends JSON only", "Deletes JSON"], e: "It makes req.body available for JSON requests.", d: "hard" },
  { q: "What is a REST API?", a: "An API style using resources and HTTP methods", wrong: ["A database", "A CSS library", "A browser"], e: "REST APIs commonly use GET, POST, PUT, DELETE.", d: "normal" },
  { q: "What is async I/O in Node.js?", a: "Non-blocking input/output operations", wrong: ["Blocking all code", "Only synchronous code", "No I/O"], e: "Node handles many I/O tasks efficiently.", d: "hard" },
  { q: "What is the Node event loop?", a: "A system that handles asynchronous callbacks", wrong: ["A for loop", "A database", "A CSS engine"], e: "It lets Node process async events.", d: "hard" },
  { q: "What is rate limiting?", a: "Restricting how many requests a client can make", wrong: ["Speeding up CPU", "Limiting CSS", "Limiting database size only"], e: "Rate limiting helps prevent abuse.", d: "hard" },
  { q: "What is a webhook?", a: "A service sending data to a URL when an event happens", wrong: ["A CSS hook", "A database index", "A React hook"], e: "Webhooks push event data.", d: "hard" },
  { q: "What is a database connection string?", a: "Info needed to connect to a database", wrong: ["A CSS selector", "A password only", "A URL route"], e: "Connection strings include host, user, db, etc.", d: "hard" },
  { q: "What is a 201 status code?", a: "Created", wrong: ["Not Found", "OK only", "Forbidden"], e: "201 means a resource was created successfully.", d: "normal" },
  { q: "What is a 401 status code?", a: "Unauthorized", wrong: ["Not Found", "Server Error", "Created"], e: "401 means authentication is required/failed.", d: "normal" },
  { q: "What is a 403 status code?", a: "Forbidden", wrong: ["Not Found", "OK", "Created"], e: "403 means authenticated but not allowed.", d: "normal" },
  { q: "What is npm?", a: "A package manager for Node.js", wrong: ["A browser", "A database", "A framework"], e: "npm installs and manages packages.", d: "easy" },
  { q: "What is Node REPL?", a: "An interactive shell to run Node/JS commands", wrong: ["A database", "A server framework", "A package"], e: "REPL stands for Read-Eval-Print Loop.", d: "hard" },
  { q: "What is the purpose of .env files?", a: "Store environment variables locally", wrong: ["Store CSS", "Store HTML", "Store images"], e: ".env files keep config out of code.", d: "normal" },
  { q: "What is an API response?", a: "Data sent back from the server", wrong: ["The request", "The database", "The browser"], e: "Responses include status and data.", d: "easy" },
  { q: "What is server-side validation?", a: "Checking data on the server before processing", wrong: ["Checking CSS", "Checking only in browser", "Checking fonts"], e: "Server validation is important for security.", d: "normal" },
];

const PYTHON_FACTS: Fact[] = [
  { q: "What is Python?", a: "A popular, easy-to-read programming language", wrong: ["A snake only", "A database", "A web browser"], e: "Python is used for web, data, AI, and more.", d: "easy" },
  { q: "How do you print text in Python?", a: "print('Hello')", wrong: ["echo('Hello')", "console.log('Hello')", "printf('Hello')"], e: "print() outputs text in Python.", d: "easy" },
  { q: "Which symbol starts a comment in Python?", a: "#", wrong: ["//", "<!--", "/*"], e: "Python uses # for comments.", d: "easy" },
  { q: "How do you create a variable in Python?", a: "name = 'Alex'", wrong: ["let name = 'Alex'", "var name = 'Alex'", "string name = 'Alex'"], e: "Python variables are assigned with =.", d: "easy" },
  { q: "Which data type stores text in Python?", a: "str", wrong: ["int", "bool", "float"], e: "Strings store text.", d: "easy" },
  { q: "Which data type stores whole numbers?", a: "int", wrong: ["str", "bool", "list"], e: "int represents integers.", d: "easy" },
  { q: "Which data type stores True/False?", a: "bool", wrong: ["str", "int", "float"], e: "bool values are True or False.", d: "easy" },
  { q: "Which data type stores decimal numbers?", a: "float", wrong: ["int", "str", "bool"], e: "float represents decimal numbers.", d: "easy" },
  { q: "How do you create a list in Python?", a: "[1, 2, 3]", wrong: ["(1, 2, 3) only", "{1, 2, 3} only", "<1,2,3>"], e: "Lists use square brackets.", d: "easy" },
  { q: "How do you create a dictionary in Python?", a: "{'name': 'Alex'}", wrong: ["['name':'Alex']", "('name','Alex')", "<name:Alex>"], e: "Dictionaries store key-value pairs.", d: "normal" },
  { q: "Which keyword defines a function in Python?", a: "def", wrong: ["function", "func", "define"], e: "Python functions start with def.", d: "easy" },
  { q: "Which keyword creates a conditional?", a: "if", wrong: ["when", "check", "cond"], e: "if runs code when condition is true.", d: "easy" },
  { q: "Which keyword is used for else-if in Python?", a: "elif", wrong: ["else if", "elseif", "elifif"], e: "Python uses elif for additional conditions.", d: "easy" },
  { q: "Which loop iterates over items in a list?", a: "for", wrong: ["loop", "foreach", "repeat"], e: "for loops iterate over sequences.", d: "easy" },
  { q: "Which loop repeats while a condition is true?", a: "while", wrong: ["for", "until", "loop"], e: "while loops continue while condition is true.", d: "easy" },
  { q: "How do you get the length of a list?", a: "len(my_list)", wrong: ["my_list.length", "size(my_list)", "count(my_list) only"], e: "len() returns the number of items.", d: "easy" },
  { q: "How do you add an item to a list?", a: "my_list.append(item)", wrong: ["my_list.push(item)", "my_list.addEnd(item)", "append(my_list,item) only"], e: "append adds an item to the end of a list.", d: "easy" },
  { q: "What is indentation used for in Python?", a: "Defining code blocks", wrong: ["Decoration only", "Comments", "String formatting only"], e: "Indentation is required in Python blocks.", d: "easy" },
  { q: "Which operator checks equality in Python?", a: "==", wrong: ["=", "===", "equals"], e: "== compares values for equality.", d: "easy" },
  { q: "Which operator assigns a value?", a: "=", wrong: ["==", ":=", "->"], e: "= assigns a value to a variable.", d: "easy" },
  { q: "What is a tuple?", a: "An ordered, immutable collection", wrong: ["A mutable list", "A dictionary", "A string"], e: "Tuples use parentheses and cannot be changed.", d: "normal" },
  { q: "What is a set in Python?", a: "An unordered collection of unique items", wrong: ["An ordered list", "A dictionary key", "A string"], e: "Sets remove duplicates automatically.", d: "normal" },
  { q: "How do you read input from a user?", a: "input()", wrong: ["read()", "scan()", "get()"], e: "input() reads text from the user.", d: "easy" },
  { q: "Which keyword imports a module?", a: "import", wrong: ["include", "require", "use"], e: "import loads a module.", d: "easy" },
  { q: "What is pip?", a: "Python's package installer", wrong: ["A Python loop", "A variable type", "A web browser"], e: "pip installs Python packages.", d: "normal" },
  { q: "How do you start a class in Python?", a: "class MyClass:", wrong: ["def class MyClass:", "object MyClass:", "new class MyClass:"], e: "class defines a new class.", d: "normal" },
  { q: "What is __init__?", a: "A constructor method for initializing objects", wrong: ["A loop", "A module", "A comment"], e: "__init__ runs when an object is created.", d: "hard" },
  { q: "What is a module in Python?", a: "A file containing Python code that can be imported", wrong: ["A variable", "A comment", "A loop"], e: "Modules help organize code.", d: "normal" },
  { q: "Which keyword returns a value from a function?", a: "return", wrong: ["give", "output", "send"], e: "return sends a value back to the caller.", d: "easy" },
  { q: "What is a string slice?", a: "Getting part of a string using indexes", wrong: ["Cutting a computer", "Deleting a string", "A string type"], e: "Example: text[0:3].", d: "normal" },
  { q: "What is a list comprehension?", a: "A short way to create lists", wrong: ["A list comment", "A list error", "A list import"], e: "Example: [x*x for x in range(5)].", d: "hard" },
  { q: "Which method converts a string to lowercase?", a: "lower()", wrong: ["down()", "small()", "toLower()"], e: "lower() returns a lowercase string.", d: "easy" },
  { q: "Which method converts a string to uppercase?", a: "upper()", wrong: ["up()", "big()", "toUpper()"], e: "upper() returns an uppercase string.", d: "easy" },
  { q: "What does range(5) produce?", a: "Numbers 0 to 4", wrong: ["Numbers 1 to 5", "Only 5", "Numbers 0 to 5"], e: "range stops before the end value.", d: "normal" },
  { q: "How do you handle errors in Python?", a: "try/except", wrong: ["try/catch", "catch/except", "error/handle"], e: "Python uses try and except blocks.", d: "normal" },
  { q: "What is None in Python?", a: "A value representing no value/null", wrong: ["Zero", "False", "Empty string always"], e: "None is Python's null-like value.", d: "normal" },
  { q: "What is a boolean operator for AND in Python?", a: "and", wrong: ["&&", "&", "ANDONLY"], e: "Python uses and, or, not.", d: "easy" },
  { q: "What is a boolean operator for OR in Python?", a: "or", wrong: ["||", "|", "ORONLY"], e: "Python uses readable boolean operators.", d: "easy" },
  { q: "What is a boolean operator for NOT in Python?", a: "not", wrong: ["!", "~", "no"], e: "not reverses a boolean value.", d: "easy" },
  { q: "How do you check the type of a value?", a: "type(value)", wrong: ["typeof value", "value.type()", "kind(value)"], e: "type() returns the value's type.", d: "easy" },
  { q: "What is a virtual environment?", a: "An isolated Python environment for project packages", wrong: ["A VR game", "A cloud server", "A Python loop"], e: "Virtual environments keep dependencies separate.", d: "hard" },
  { q: "Which file often lists Python dependencies?", a: "requirements.txt", wrong: ["package.json", "deps.py", "python.lock only"], e: "requirements.txt is commonly used for pip installs.", d: "normal" },
  { q: "What does len('cat') return?", a: "3", wrong: ["2", "4", "'cat'"], e: "The string has three characters.", d: "easy" },
  { q: "How do you create a comment block conventionally?", a: "Use # on each line or docstrings for docs", wrong: ["/* */", "<!-- -->", "//"], e: "Python uses #; docstrings are for documentation strings.", d: "normal" },
  { q: "What is a dictionary key?", a: "The name used to access a value", wrong: ["A password", "A list index only", "A function"], e: "Dictionaries map keys to values.", d: "easy" },
  { q: "What is PEP 8?", a: "Python style guide recommendations", wrong: ["A Python version", "A database", "A web framework"], e: "PEP 8 helps keep Python code readable.", d: "hard" },
  { q: "What does 'import math' do?", a: "Loads the math module", wrong: ["Creates math", "Deletes math", "Prints math"], e: "import makes module functions available.", d: "easy" },
  { q: "Which method removes whitespace from both ends of a string?", a: "strip()", wrong: ["trim()", "cut()", "clean()"], e: "strip() removes surrounding whitespace.", d: "normal" },
  { q: "What is an f-string?", a: "A formatted string literal like f'Hi {name}'", wrong: ["A file string", "A function string", "A fast string"], e: "f-strings embed expressions inside strings.", d: "normal" },
  { q: "What is a loop 'break'?", a: "Stops the loop early", wrong: ["Skips one item", "Restarts loop", "Creates error"], e: "break exits the loop.", d: "easy" },
];

const FLASK_FACTS: Fact[] = [
  { q: "What is Flask?", a: "A lightweight Python web framework", wrong: ["A JavaScript library", "A database", "A C++ compiler"], e: "Flask helps build web apps with Python.", d: "easy" },
  { q: "Which language is Flask written for?", a: "Python", wrong: ["JavaScript", "Java", "C#"], e: "Flask is a Python framework.", d: "easy" },
  { q: "Which command commonly installs Flask?", a: "pip install flask", wrong: ["npm install flask", "install flask", "python get flask"], e: "pip installs Python packages.", d: "easy" },
  { q: "What is a route in Flask?", a: "A URL pattern mapped to a Python function", wrong: ["A database table", "A CSS file", "A template only"], e: "Routes decide which function handles a URL.", d: "easy" },
  { q: "Which decorator creates a route in Flask?", a: "@app.route()", wrong: ["@route.app()", "@flask.path()", "@url()"], e: "@app.route('/path') binds a URL to a view function.", d: "easy" },
  { q: "What is a view function in Flask?", a: "A function that returns a response for a route", wrong: ["A CSS function", "A database table", "A template file"], e: "View functions handle requests and return responses.", d: "normal" },
  { q: "Which object represents the incoming HTTP request in Flask?", a: "request", wrong: ["response", "reqs", "incoming"], e: "The request object contains request data.", d: "normal" },
  { q: "Which function renders an HTML template in Flask?", a: "render_template()", wrong: ["render_html()", "template()", "show_template()"], e: "render_template renders Jinja templates.", d: "normal" },
  { q: "What template engine does Flask use by default?", a: "Jinja2", wrong: ["EJS", "Pug", "Handlebars"], e: "Flask uses Jinja2 templates.", d: "normal" },
  { q: "Where are templates usually stored in a Flask project?", a: "templates/ folder", wrong: ["views/ folder only", "html/ folder only", "static/templates/"], e: "Flask looks for templates in templates by default.", d: "normal" },
  { q: "Where are static files like CSS usually stored in Flask?", a: "static/ folder", wrong: ["assets/ only", "public/ only", "css/ only"], e: "Flask serves static files from static by default.", d: "normal" },
  { q: "How do you run a basic Flask app file directly?", a: "python app.py", wrong: ["node app.py", "flaskrun app.py", "run app.py only"], e: "You can run the Python file directly if configured.", d: "easy" },
  { q: "What is Flask's debug mode useful for?", a: "Showing errors and auto-reloading during development", wrong: ["Production security", "Faster database", "Minifying CSS"], e: "Debug mode helps during development, not production.", d: "normal" },
  { q: "What HTTP method is used by default in a Flask route if not specified?", a: "GET", wrong: ["POST", "PUT", "DELETE"], e: "Routes accept GET by default.", d: "normal" },
  { q: "How can a Flask route accept POST requests?", a: "Add methods=['POST'] to route", wrong: ["Use @post.route", "Use POST=True only", "Rename function to post"], e: "The methods argument specifies allowed HTTP methods.", d: "normal" },
  { q: "What does url_for() do in Flask?", a: "Builds a URL for a view function", wrong: ["Creates database URL", "Redirects always", "Loads CSS"], e: "url_for helps avoid hardcoding URLs.", d: "hard" },
  { q: "What does redirect() do in Flask?", a: "Sends the user to a different URL", wrong: ["Renders template", "Deletes route", "Saves file"], e: "redirect returns a redirect response.", d: "easy" },
  { q: "What is Flask __name__ used for?", a: "Telling Flask where the app is located", wrong: ["Naming database", "Setting port", "Creating template"], e: "app = Flask(__name__) is the common pattern.", d: "normal" },
  { q: "What is a Flask blueprint?", a: "A way to organize routes into reusable components", wrong: ["A database schema", "A CSS theme", "A template engine"], e: "Blueprints help structure larger apps.", d: "hard" },
  { q: "What is Jinja2 used for?", a: "Rendering dynamic HTML templates", wrong: ["Database queries", "CSS animation", "Running JavaScript"], e: "Jinja2 lets you insert data into HTML.", d: "normal" },
  { q: "How do you output a variable in Jinja2?", a: "{{ variable }}", wrong: ["{% variable %}", "[[ variable ]]", "<%= variable %>"], e: "Double curly braces output expressions.", d: "normal" },
  { q: "How do you write a Jinja2 control statement?", a: "{% if condition %}", wrong: ["{{ if condition }}", "<% if condition %>", "[if condition]"], e: "Control statements use {% %}.", d: "hard" },
  { q: "What is Flask good for?", a: "Small to medium web apps and APIs", wrong: ["Only mobile games", "Only databases", "Only CSS"], e: "Flask is simple and flexible.", d: "easy" },
  { q: "What does jsonify() do in Flask?", a: "Returns a JSON response", wrong: ["Parses JSON only", "Creates template", "Opens file"], e: "jsonify helps send JSON API responses.", d: "normal" },
  { q: "What is a GET request usually used for?", a: "Retrieving data", wrong: ["Deleting data", "Creating data always", "Updating password only"], e: "GET requests fetch resources.", d: "easy" },
  { q: "What is a POST request usually used for?", a: "Sending data to create/process something", wrong: ["Getting CSS", "Loading images only", "Deleting cache only"], e: "POST sends data in request body.", d: "easy" },
  { q: "What is a Flask app instance?", a: "The object created by Flask(__name__)", wrong: ["A database row", "A browser tab", "A template"], e: "The app instance configures and runs the web app.", d: "normal" },
  { q: "What is session in Flask?", a: "A way to store user data across requests", wrong: ["A database table only", "A CSS file", "A Python loop"], e: "Sessions can remember user info between requests.", d: "hard" },
  { q: "What is a 404 page?", a: "A page shown when a route/resource is not found", wrong: ["A success page", "A login page", "A home page"], e: "You can customize 404 handlers in Flask.", d: "easy" },
  { q: "Why should debug mode be off in production?", a: "It can expose sensitive information", wrong: ["It makes app colorful", "It removes routes", "It disables HTML"], e: "Debug mode is unsafe for public deployment.", d: "normal" },
  { q: "What is request.args used for?", a: "Accessing query string parameters", wrong: ["Accessing JSON body", "Accessing files", "Accessing database"], e: "Query params come from the URL.", d: "hard" },
  { q: "What is request.form used for?", a: "Accessing form data from POST requests", wrong: ["Accessing URL params", "Accessing templates", "Accessing CSS"], e: "request.form reads submitted form fields.", d: "hard" },
  { q: "What is an API in Flask?", a: "Routes that return data, often JSON", wrong: ["A template only", "A static file", "A database"], e: "Flask can be used to build APIs.", d: "easy" },
  { q: "What does app.run() do?", a: "Starts the Flask development server", wrong: ["Deploys to production", "Creates database", "Compiles templates"], e: "app.run starts a local dev server.", d: "easy" },
  { q: "What is a template variable?", a: "Data passed from Python into an HTML template", wrong: ["A CSS var only", "A database", "A route"], e: "render_template can pass variables to Jinja.", d: "normal" },
  { q: "What folder name does Flask use for static files by default?", a: "static", wrong: ["public", "assets", "files"], e: "Static files go in static/ by default.", d: "easy" },
  { q: "What is Flask-WTF commonly used for?", a: "Form handling and validation", wrong: ["Database migration", "CSS styling", "Image processing"], e: "Flask-WTF integrates WTForms with Flask.", d: "hard" },
  { q: "What is a redirect status code commonly used?", a: "302", wrong: ["200", "404", "500"], e: "302 is a common temporary redirect status.", d: "hard" },
  { q: "What is the purpose of a base template?", a: "To share common layout across pages", wrong: ["To store database data", "To replace Python", "To serve images"], e: "Template inheritance avoids repeating layout.", d: "normal" },
  { q: "What is template inheritance in Jinja2?", a: "Child templates extend a base template", wrong: ["Copying files manually", "Database inheritance", "CSS inheritance only"], e: "Use {% extends 'base.html' %}.", d: "hard" },
  { q: "What is a route parameter?", a: "A variable part of a URL path", wrong: ["A query only", "A cookie", "A template"], e: "Example: /user/<name>.", d: "normal" },
  { q: "How do you return plain text in Flask?", a: "Return a string from the view function", wrong: ["print a string", "echo string", "render string()"], e: "Returning a string sends a simple response.", d: "easy" },
  { q: "What is a virtual environment good for with Flask?", a: "Keeping project dependencies isolated", wrong: ["Making Flask faster always", "Replacing Python", "Hosting website"], e: "venv helps manage package versions per project.", d: "normal" },
  { q: "What is Werkzeug?", a: "A WSGI utility library Flask builds on", wrong: ["A database", "A template engine", "A browser"], e: "Werkzeug provides routing and request/response utilities.", d: "hard" },
  { q: "What is WSGI?", a: "A standard interface between Python web apps and servers", wrong: ["A database", "A CSS framework", "A JavaScript API"], e: "WSGI lets Python web apps talk to web servers.", d: "hard" },
  { q: "What does 'pip freeze' help with?", a: "Listing installed packages and versions", wrong: ["Stopping pip", "Freezing computer", "Installing Flask"], e: "Often used to create requirements.txt.", d: "normal" },
  { q: "Which Flask object is used for app configuration?", a: "app.config", wrong: ["app.settingsOnly", "config.app", "flask.configOnly"], e: "app.config stores configuration values.", d: "hard" },
  { q: "What should you use for production Flask deployment?", a: "A production WSGI server", wrong: ["Debug server only", "python print", "Jinja only"], e: "Use servers like Gunicorn/uWSGI behind a reverse proxy.", d: "hard" },
  { q: "What is a static file?", a: "A file served as-is, like CSS, JS, or images", wrong: ["A Python route", "A database", "A template variable"], e: "Static files don't need template rendering.", d: "easy" },
  { q: "What is a template?", a: "An HTML file that can include dynamic data", wrong: ["A database", "A Python package", "A CSS reset"], e: "Templates render dynamic pages.", d: "easy" },
];

const CPP_FACTS: Fact[] = [
  { q: "What is C++?", a: "A powerful programming language used for software, games, and systems", wrong: ["A web browser", "A database", "An operating system only"], e: "C++ is used for performance-critical programs.", d: "easy" },
  { q: "Which symbol ends most C++ statements?", a: ";", wrong: [":", ".", ","], e: "Semicolons end statements in C++.", d: "easy" },
  { q: "Which header is commonly used for input/output?", a: "<iostream>", wrong: ["<stdio>", "<input>", "<io>"], e: "iostream provides cout and cin.", d: "easy" },
  { q: "Which object prints output to the console?", a: "cout", wrong: ["cin", "print", "output"], e: "cout is used with << for output.", d: "easy" },
  { q: "Which object reads input from the console?", a: "cin", wrong: ["cout", "input", "scan"], e: "cin is used with >> for input.", d: "easy" },
  { q: "What is the correct main function signature?", a: "int main()", wrong: ["main()", "void start()", "function main()"], e: "C++ programs start at main.", d: "easy" },
  { q: "Which keyword creates a variable that cannot change?", a: "const", wrong: ["let", "fixed", "static-only"], e: "const makes a value read-only.", d: "easy" },
  { q: "Which type stores whole numbers?", a: "int", wrong: ["string", "bool", "float-only"], e: "int stores integers.", d: "easy" },
  { q: "Which type stores true or false?", a: "bool", wrong: ["int", "char", "string"], e: "bool stores boolean values.", d: "easy" },
  { q: "Which type stores a single character?", a: "char", wrong: ["string", "int", "bool"], e: "char stores one character.", d: "easy" },
  { q: "Which type stores decimal numbers?", a: "double", wrong: ["int", "char", "bool"], e: "double stores floating-point numbers.", d: "easy" },
  { q: "Which operator is used for addition?", a: "+", wrong: ["*", "-", "/"], e: "+ adds numbers.", d: "easy" },
  { q: "Which operator checks equality?", a: "==", wrong: ["=", "!=", "<="], e: "== compares two values.", d: "easy" },
  { q: "Which operator assigns a value?", a: "=", wrong: ["==", ":=", "->"], e: "= assigns values to variables.", d: "easy" },
  { q: "Which statement makes a decision?", a: "if", wrong: ["for", "while", "switch-only"], e: "if executes code when condition is true.", d: "easy" },
  { q: "Which loop is best when you know the count?", a: "for", wrong: ["while", "do-while", "if"], e: "for loops are common for counted loops.", d: "easy" },
  { q: "Which loop runs while a condition is true?", a: "while", wrong: ["for", "if", "switch"], e: "while repeats as long as condition is true.", d: "easy" },
  { q: "What is an array in C++?", a: "A collection of elements of the same type", wrong: ["A single value", "A function", "A class only"], e: "Arrays store multiple values in contiguous memory.", d: "normal" },
  { q: "What is a function in C++?", a: "A reusable block of code", wrong: ["A variable", "A loop", "A comment"], e: "Functions organize and reuse code.", d: "easy" },
  { q: "Which keyword returns a value from a function?", a: "return", wrong: ["break", "send", "out"], e: "return exits a function and gives back a value.", d: "easy" },
  { q: "What is a compiler?", a: "A tool that translates C++ code into machine code", wrong: ["A text editor", "A browser", "A database"], e: "C++ is commonly compiled before running.", d: "normal" },
  { q: "What is a variable?", a: "A named storage location for a value", wrong: ["A function", "A loop", "A file"], e: "Variables hold data.", d: "easy" },
  { q: "What does '//' do in C++?", a: "Starts a single-line comment", wrong: ["Divides numbers only", "Ends program", "Creates string"], e: "// comments are ignored by compiler.", d: "easy" },
  { q: "Which library is used for strings in modern C++?", a: "<string>", wrong: ["<text>", "<str>", "<cstring-only>"], e: "std::string is defined in <string>.", d: "normal" },
  { q: "What is std?", a: "The standard namespace", wrong: ["A variable", "A function", "A compiler"], e: "Standard library features live in std namespace.", d: "normal" },
  { q: "What does 'using namespace std;' do?", a: "Allows using standard names without std:: prefix", wrong: ["Imports all files", "Creates namespace", "Deletes std"], e: "It brings std names into scope.", d: "normal" },
  { q: "What is a pointer?", a: "A variable that stores a memory address", wrong: ["A loop", "A class", "A string"], e: "Pointers point to locations in memory.", d: "hard" },
  { q: "Which symbol gets the address of a variable?", a: "&", wrong: ["*", "#", "@"], e: "& is the address-of operator.", d: "hard" },
  { q: "Which symbol dereferences a pointer?", a: "*", wrong: ["&", "->", "%"], e: "* accesses the value at the pointer's address.", d: "hard" },
  { q: "What is a class?", a: "A blueprint for creating objects", wrong: ["A function only", "A variable", "A loop"], e: "Classes define data and behavior.", d: "normal" },
  { q: "What is an object?", a: "An instance of a class", wrong: ["A class definition", "A function", "A header"], e: "Objects are created from classes.", d: "normal" },
  { q: "What is encapsulation?", a: "Bundling data and methods and controlling access", wrong: ["Repeating code", "Deleting data", "Compiling code"], e: "Encapsulation hides internal details.", d: "hard" },
  { q: "What is inheritance?", a: "A class deriving features from another class", wrong: ["Copy-paste code", "A loop", "A pointer"], e: "Inheritance enables code reuse and relationships.", d: "hard" },
  { q: "What is a constructor?", a: "A special function called when an object is created", wrong: ["A destructor", "A loop", "A header"], e: "Constructors initialize objects.", d: "normal" },
  { q: "What is a vector in C++?", a: "A dynamic array from the standard library", wrong: ["A fixed array only", "A pointer", "A string"], e: "std::vector can grow and shrink.", d: "normal" },
  { q: "Which header provides std::vector?", a: "<vector>", wrong: ["<array>", "<list>", "<vec>"], e: "Include <vector> to use std::vector.", d: "normal" },
  { q: "What is a reference?", a: "An alias for another variable", wrong: ["A pointer only", "A copy always", "A class"], e: "References refer to existing variables.", d: "hard" },
  { q: "What does ++ do?", a: "Increases a value by 1", wrong: ["Decreases by 1", "Multiplies by 2", "Compares values"], e: "++ is the increment operator.", d: "easy" },
  { q: "What does -- do?", a: "Decreases a value by 1", wrong: ["Increases by 1", "Subtracts 2", "Deletes value"], e: "-- is the decrement operator.", d: "easy" },
  { q: "Which keyword creates a constant at compile/runtime depending on use?", a: "const", wrong: ["final", "static", "let"], e: "const prevents modification.", d: "easy" },
  { q: "What is a loop 'break'?", a: "Exits the loop immediately", wrong: ["Skips iteration", "Restarts loop", "Ends program always"], e: "break stops the loop.", d: "easy" },
  { q: "What is a loop 'continue'?", a: "Skips to next iteration", wrong: ["Exits loop", "Stops program", "Repeats same iteration"], e: "continue moves to the next loop cycle.", d: "normal" },
  { q: "Which operator is logical AND?", a: "&&", wrong: ["||", "!", "&|"], e: "&& returns true if both conditions are true.", d: "easy" },
  { q: "Which operator is logical OR?", a: "||", wrong: ["&&", "!", "|&"], e: "|| returns true if either condition is true.", d: "easy" },
  { q: "What is a header file?", a: "A file that declares interfaces, often with .h/.hpp", wrong: ["A compiled binary", "A database", "A CSS file"], e: "Headers declare functions/classes for use in other files.", d: "normal" },
  { q: "What is a segmentation fault?", a: "An error from accessing invalid memory", wrong: ["A syntax error", "A CSS bug", "A slow loop"], e: "Segfaults often come from bad pointers or memory access.", d: "hard" },
  { q: "What is RAII?", a: "Resource Acquisition Is Initialization", wrong: ["Random Access Integer Input", "Run All Internal Instructions", "Read Array Index Immediately"], e: "RAII ties resource lifetime to object lifetime.", d: "hard" },
  { q: "What is a namespace?", a: "A scope that groups names to avoid conflicts", wrong: ["A memory block", "A class only", "A loop"], e: "Namespaces prevent name collisions.", d: "normal" },
  { q: "What is the output of 5 / 2 with ints in C++?", a: "2", wrong: ["2.5", "3", "2.0 always"], e: "Integer division truncates the decimal part.", d: "normal" },
  { q: "What is a template in C++?", a: "A way to write generic code for different types", wrong: ["An HTML template", "A class only", "A macro only"], e: "Templates enable generic programming.", d: "hard" },
];

const FULLSTACK_FACTS: Fact[] = [
  { q: "What does full stack development include?", a: "Both front end and back end development", wrong: ["Only front end", "Only databases", "Only design"], e: "Full stack covers client, server, and often database.", d: "easy" },
  { q: "What is the front end?", a: "The part users see and interact with", wrong: ["The database", "The server hardware", "The API secret"], e: "Front end runs in the browser/app UI.", d: "easy" },
  { q: "What is the back end?", a: "Server-side logic, APIs, and data handling", wrong: ["The page colors", "The browser only", "The images only"], e: "Back end processes requests and manages data.", d: "easy" },
  { q: "What is a database?", a: "A system for storing and retrieving data", wrong: ["A CSS file", "A browser", "A server cable"], e: "Databases persist application data.", d: "easy" },
  { q: "What is an API?", a: "An interface for software systems to communicate", wrong: ["A web page", "A server room", "A CSS class"], e: "APIs connect front end and back end.", d: "easy" },
  { q: "What is HTTP?", a: "A protocol for transferring web data", wrong: ["A programming language", "A database", "A framework"], e: "Browsers and servers communicate over HTTP/HTTPS.", d: "normal" },
  { q: "What is HTTPS?", a: "Secure HTTP with encryption", wrong: ["A faster HTML", "A database protocol only", "A CSS file"], e: "HTTPS protects data in transit.", d: "easy" },
  { q: "What is a client-server model?", a: "Clients request data/services from servers", wrong: ["Two servers only", "Two databases", "A CSS model"], e: "Browsers are clients; APIs are often servers.", d: "normal" },
  { q: "What is JSON?", a: "A lightweight data format used for APIs", wrong: ["A database", "A styling language", "A server"], e: "JSON is common for request/response bodies.", d: "easy" },
  { q: "What is REST?", a: "An API design style using HTTP methods and resources", wrong: ["A database", "A frontend framework", "A deployment tool"], e: "REST uses endpoints like /users/1.", d: "normal" },
  { q: "What does CRUD stand for?", a: "Create, Read, Update, Delete", wrong: ["Code, Run, Upload, Deploy", "Copy, Read, Use, Delete", "Create, Render, Undo, Deploy"], e: "CRUD maps to common database/API actions.", d: "easy" },
  { q: "What is SQL?", a: "A language for managing relational databases", wrong: ["A frontend library", "A server", "A CSS tool"], e: "SQL queries relational databases.", d: "normal" },
  { q: "What is NoSQL?", a: "Databases that don't use only traditional relational tables", wrong: ["No database", "Only SQL", "A CSS framework"], e: "MongoDB is a common NoSQL database.", d: "normal" },
  { q: "What is authentication?", a: "Verifying who a user is", wrong: ["Styling a page", "Saving files", "Deploying app"], e: "Login systems handle authentication.", d: "easy" },
  { q: "What is authorization?", a: "Checking what a user can do", wrong: ["Checking who a user is", "Loading CSS", "Creating database"], e: "Permissions are authorization.", d: "normal" },
  { q: "What is deployment?", a: "Making an app available to users", wrong: ["Deleting code", "Writing tests only", "Designing logo"], e: "Deployment publishes your app.", d: "easy" },
  { q: "What is Git?", a: "A version control system", wrong: ["A database", "A hosting site only", "A programming language"], e: "Git tracks code changes.", d: "easy" },
  { q: "What is GitHub?", a: "A platform for hosting Git repositories", wrong: ["A programming language", "A database", "A browser"], e: "GitHub supports collaboration and code hosting.", d: "easy" },
  { q: "What is a framework?", a: "A structured set of tools for building apps", wrong: ["A bug", "A server only", "A database row"], e: "Frameworks speed up development.", d: "easy" },
  { q: "What is a library?", a: "Reusable code you can call from your app", wrong: ["A full app structure always", "A database", "A server"], e: "Libraries solve specific problems.", d: "normal" },
  { q: "What is responsive design?", a: "Design that adapts to screen sizes", wrong: ["Design that responds to email", "Only mobile design", "Only desktop design"], e: "Responsive design works on many devices.", d: "easy" },
  { q: "What is an environment variable?", a: "Configuration stored outside source code", wrong: ["A CSS variable", "A database row", "A React prop"], e: "Used for secrets and config.", d: "normal" },
  { q: "What is a build process?", a: "Transforming source code into optimized output for deployment", wrong: ["Deleting code", "Writing docs", "Testing users"], e: "Build tools bundle and optimize apps.", d: "normal" },
  { q: "What is an SPA?", a: "Single Page Application", wrong: ["Server Page App", "Simple Program App", "Single Python App"], e: "SPAs update content without full reloads.", d: "normal" },
  { q: "What is SSR?", a: "Server-Side Rendering", wrong: ["Simple Style Rules", "Server Script Runner", "Single Site Route"], e: "SSR renders HTML on the server.", d: "normal" },
  { q: "What is a CDN?", a: "Content Delivery Network", wrong: ["Code Data Node", "Central Database Network", "CSS Design Net"], e: "CDNs serve assets from locations closer to users.", d: "hard" },
  { q: "What is caching?", a: "Storing data temporarily for faster access", wrong: ["Deleting data", "Encrypting data", "Backing up data only"], e: "Caching improves performance.", d: "normal" },
  { q: "What is load balancing?", a: "Distributing traffic across multiple servers", wrong: ["Balancing CSS", "Balancing database rows", "Balancing images"], e: "Load balancers improve reliability and scale.", d: "hard" },
  { q: "What is a monolith?", a: "An app built as one large unit", wrong: ["Many tiny services always", "A database", "A frontend only"], e: "Monoliths contrast with microservices.", d: "hard" },
  { q: "What is a microservice?", a: "A small independent service in a larger system", wrong: ["A tiny CSS file", "A small database", "A mobile app only"], e: "Microservices split functionality into services.", d: "hard" },
  { q: "What is Docker used for?", a: "Packaging apps and dependencies into containers", wrong: ["Writing CSS", "Managing databases only", "Creating images only"], e: "Containers help apps run consistently.", d: "hard" },
  { q: "What is CI/CD?", a: "Continuous Integration / Continuous Delivery", wrong: ["Code Input / Code Delete", "Central Internet / Cloud Data", "Continuous Image / CSS Deploy"], e: "CI/CD automates testing and deployment.", d: "hard" },
  { q: "What is a web server?", a: "Software that handles HTTP requests and serves responses", wrong: ["A browser", "A database", "A CSS file"], e: "Nginx and Apache are web servers.", d: "normal" },
  { q: "What is an ORM?", a: "Object-Relational Mapping tool", wrong: ["Online Route Manager", "Object Render Model", "Open Resource Map"], e: "ORMs map database rows to objects.", d: "hard" },
  { q: "What is a migration in databases?", a: "A controlled change to database schema", wrong: ["Moving servers only", "A backup", "A query result"], e: "Migrations track schema changes over time.", d: "hard" },
  { q: "What is a cookie?", a: "Small browser-stored data sent with requests", wrong: ["A server file", "A database table", "A CSS class"], e: "Cookies are often used for sessions.", d: "normal" },
  { q: "What is localStorage?", a: "Browser key-value storage that persists", wrong: ["Server storage", "A cookie only", "A database"], e: "Useful for client-side preferences.", d: "normal" },
  { q: "What is a JWT?", a: "JSON Web Token", wrong: ["Java Web Tool", "JavaScript Widget Token", "Joined Web Text"], e: "JWTs are often used for auth tokens.", d: "hard" },
  { q: "What is XSS?", a: "Cross-Site Scripting attack", wrong: ["Extra Style Sheet", "Cross Server SQL", "XML Site System"], e: "XSS injects malicious scripts into pages.", d: "hard" },
  { q: "What is SQL injection?", a: "An attack inserting malicious SQL through input", wrong: ["A database backup", "A SQL feature", "A query optimizer"], e: "Parameterized queries help prevent it.", d: "hard" },
  { q: "What is HTTPS certificate for?", a: "Verifying site identity and enabling encryption", wrong: ["Styling site", "Speeding CSS", "Storing passwords"], e: "Certificates support secure connections.", d: "hard" },
  { q: "What is a reverse proxy?", a: "A server that forwards client requests to backend servers", wrong: ["A browser plugin", "A database", "A frontend framework"], e: "Nginx can act as a reverse proxy.", d: "hard" },
  { q: "What is scalability?", a: "Ability to handle growth in users or load", wrong: ["Ability to change colors", "Ability to delete data", "Ability to compile faster"], e: "Scalable systems handle increased demand.", d: "normal" },
  { q: "What is latency?", a: "Delay before data transfer begins or response arrives", wrong: ["Bandwidth", "Storage size", "CPU cores"], e: "Lower latency means faster responses.", d: "normal" },
  { q: "What is bandwidth?", a: "Amount of data that can be transferred over time", wrong: ["Delay", "Storage type", "Screen width"], e: "Bandwidth is capacity; latency is delay.", d: "normal" },
  { q: "What is an endpoint test?", a: "A test that checks an API endpoint behavior", wrong: ["A CSS test", "A color test", "A font test"], e: "Endpoint tests verify request/response behavior.", d: "normal" },
  { q: "What is a production environment?", a: "The live environment used by real users", wrong: ["A local test only", "A design mockup", "A code comment"], e: "Production is where the real app runs.", d: "easy" },
  { q: "What is a staging environment?", a: "A pre-production environment for testing", wrong: ["The live app", "A developer laptop only", "A database backup"], e: "Staging mirrors production for safe testing.", d: "normal" },
  { q: "What is a full stack developer?", a: "A developer who works on front end and back end", wrong: ["Only designer", "Only DBA", "Only tester"], e: "They can build across the app stack.", d: "easy" },
  { q: "What is a stack overflow error (general concept)?", a: "An error when call stack exceeds its limit", wrong: ["A website only", "A CSS overflow", "A database full error only"], e: "Often caused by infinite recursion.", d: "hard" },
];
`;

const tail = String.raw`
/* ------------------------------------------------------------------ */
/* Build bank                                                          */
/* ------------------------------------------------------------------ */

const FACTS_BY_CATEGORY: Record<FlashCategory, Fact[]> = {
  "web-foundation": WEB_FOUNDATION_FACTS,
  html: HTML_FACTS,
  css: CSS_FACTS,
  javascript: JS_FACTS,
  react: REACT_FACTS,
  node: NODE_FACTS,
  python: PYTHON_FACTS,
  flask: FLASK_FACTS,
  cpp: CPP_FACTS,
  fullstack: FULLSTACK_FACTS,
};

function buildBank(): FlashQuestion[] {
  const all: FlashQuestion[] = [];
  (Object.keys(FACTS_BY_CATEGORY) as FlashCategory[]).forEach((cat) => {
    all.push(...makeFacts(cat, FACTS_BY_CATEGORY[cat]));
  });
  return all;
}

export const FLASH_QUESTION_BANK: FlashQuestion[] = buildBank();

export function getQuestionsByCategory(category: FlashCategory): FlashQuestion[] {
  return FLASH_QUESTION_BANK.filter((q) => q.category === category);
}

export function getCategoryCount(category: FlashCategory): number {
  return getQuestionsByCategory(category).length;
}

export function pickQuestions(
  category: FlashCategory,
  difficulty: FlashDifficulty,
  count: number,
): FlashQuestion[] {
  const pool = getQuestionsByCategory(category).filter((q) => matchesDifficulty(q.difficulty, difficulty));
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

function matchesDifficulty(qd: FlashDifficulty, selected: FlashDifficulty): boolean {
  if (selected === "easy") return qd === "easy";
  if (selected === "normal") return qd === "easy" || qd === "normal";
  return true; // hard includes all
}

export const DIFFICULTY_CONFIG: Record<FlashDifficulty, { label: string; description: string; questions: number; points: number; timeLabel: string }> = {
  easy: { label: "Easy", description: "Relaxed pace, core concepts", questions: 10, points: 10, timeLabel: "No timer" },
  normal: { label: "Normal", description: "A good challenge mix", questions: 15, points: 15, timeLabel: "No timer" },
  hard: { label: "Hard", description: "Deeper concepts, more questions", questions: 20, points: 20, timeLabel: "No timer" },
};