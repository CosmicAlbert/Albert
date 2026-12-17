// Display the current year automatically in the footer.
// new Date() gets the current date.
// getFullYear() extracts the year.
// textContent places that year inside the HTML element with id="year".
document.getElementById("year").textContent = new Date().getFullYear();


// DARK MODE

// Finds the button in HTML that has the id "theme-toggle".
const themeButton = document.getElementById("theme-toggle");

// This function changes the website between dark mode and light mode.
// isDark is a parameter that receives true or false.
function applyTheme(isDark) {

    // Adds the "dark-mode" class when isDark is true.
    // Removes the class when isDark is false.
    document.body.classList.toggle("dark-mode", isDark);

    // Changes the button text depending on the selected theme.
    // The ? : is called a ternary operator (a short if/else).
    themeButton.textContent = isDark ? "Light Mode" : "Dark Mode";
}

// Creates a variable to store the user's previously selected theme.
let savedTheme = null;

// try allows us to run code that might produce an error.
try {

    // Gets the saved theme from the browser's local storage.
    savedTheme = localStorage.getItem("theme");

} catch (error) {

    // If local storage fails, savedTheme stays null.
    savedTheme = null;
}

// Checks whether the saved theme is "dark".
// If it is, dark mode is activated. Otherwise, light mode is used.
applyTheme(savedTheme === "dark");

// addEventListener waits for the user to click the theme button.
themeButton.addEventListener("click", () => {

    // Checks if the body currently has the dark-mode class.
    // ! means NOT, so this reverses the current result.
    const isDark = !document.body.classList.contains("dark-mode");

    // Applies the newly selected theme.
    applyTheme(isDark);

    try {

        // Saves the user's choice so it can be remembered next time.
        // If isDark is true, "dark" is saved; otherwise, "light".
        localStorage.setItem("theme", isDark ? "dark" : "light");

    } catch (error) {

        // Handles situations where the browser does not allow local storage.
    }
});


// PROJECT TABLE
// This section loads project information from data/projects.json
// and displays it inside an HTML table.

// Gets the HTML table element.
const dataTable = document.getElementById("data-table");

// Gets the table body where project rows will be inserted.
const dataBody = document.getElementById("data-body");

// Gets the element that displays loading or error messages.
const dataStatus = document.getElementById("data-status");

// Gets the element where the status message is displayed.
const dataMessage = document.getElementById("data-message");

// Gets the retry button.
const dataRetry = document.getElementById("data-retry");

// Gets the search input field.
const dataSearch = document.getElementById("data-search");

// Gets the element that displays the number of projects.
const dataCount = document.getElementById("data-count");

// Creates an empty array.
// The project information from the JSON file will be stored here.
let projects = [];


// This function displays a message when projects are loading
// or when an error occurs.
function showStatus(message, showRetry) {

    // Places the message inside the HTML element.
    dataMessage.textContent = message;

    // Shows or hides the retry button.
    dataRetry.classList.toggle("is-hidden", !showRetry);

    // Makes the status message visible.
    dataStatus.classList.remove("is-hidden");

    // Hides the project table.
    dataTable.classList.add("is-hidden");
}


// This function hides the status message and displays the table.
function hideStatus() {

    // Hides the status message.
    dataStatus.classList.add("is-hidden");

    // Makes the project table visible.
    dataTable.classList.remove("is-hidden");
}


// This function displays the projects in the table.
function renderTable() {

    // Gets the text typed into the search box.
    // trim() removes unnecessary spaces at the beginning and end.
    // toLowerCase() makes the search case-insensitive.
    const query = dataSearch.value.trim().toLowerCase();

    // filter() creates a new array containing only matching projects.
    const filteredProjects = projects.filter((project) => {

        // Checks whether the search text appears in the project name
        // OR in the project description.
        return (
            project.name.toLowerCase().includes(query) ||
            project.description.toLowerCase().includes(query)
        );
    });

    // Clears the existing table rows before displaying the results.
    dataBody.textContent = "";

    // Displays how many projects match the search.
    dataCount.textContent =
        filteredProjects.length + " of " + projects.length + " projects";

    // Checks whether the search returned zero projects.
    if (filteredProjects.length === 0) {

        // Displays a message if nothing matches.
        showStatus("No projects match your search.", false);

        // Stops the function here.
        return;
    }

    // Hides the status message and shows the table.
    hideStatus();

    // forEach() goes through every project in the filtered array.
    filteredProjects.forEach((project) => {

        // Creates a new table row.
        const row = document.createElement("tr");

        // Creates a table cell for the project name.
        const nameCell = document.createElement("td");

        // Places the project name inside the cell.
        nameCell.textContent = project.name;

        // Adds a data-label attribute, useful for responsive table styling.
        nameCell.setAttribute("data-label", "Project");

        // Creates a table cell for the project screenshot.
        const imageCell = document.createElement("td");

        // Adds a label to identify this cell.
        imageCell.setAttribute("data-label", "Screenshot");

        // Creates an image element.
        const image = document.createElement("img");

        // Gets the image path from the project data.
        image.src = project.image;

        // Adds alternative text for accessibility.
        image.alt = project.name + " screenshot";

        // Adds a CSS class so the image can be styled.
        image.className = "project-preview";

        // Places the image inside its table cell.
        imageCell.appendChild(image);

        // Creates a table cell for the project description.
        const descriptionCell = document.createElement("td");

        // Places the description inside the cell.
        descriptionCell.textContent = project.description;

        // Adds a label for responsive styling.
        descriptionCell.setAttribute("data-label", "Description");

        // Adds the project name cell to the row.
        row.appendChild(nameCell);

        // Adds the screenshot cell to the row.
        row.appendChild(imageCell);

        // Adds the description cell to the row.
        row.appendChild(descriptionCell);

        // Adds the completed row to the table body.
        dataBody.appendChild(row);
    });
}

// This function loads the project information from the JSON file.
// async allows us to use await when waiting for data.
async function loadProjects() {

    // Displays a loading message while the project data is being retrieved.
    showStatus("Loading projects...", false);

    // Clears the project count while loading.
    dataCount.textContent = "";

    try {

        // fetch() sends a request to the projects.json file.
        // await waits for the server to respond before continuing.
        const response = await fetch("data/projects.json");

        // Checks whether the request was successful.
        // response.ok is false if the server returns an unsuccessful status.
        if (!response.ok) {

            // throw creates an error that will be handled by catch.
            throw new Error("Request failed with status " + response.status);
        }

        // Converts the response into JavaScript data (an array of objects).
        // The result is stored inside the projects variable.
        projects = await response.json();

        // Calls renderTable() to display the loaded projects.
        renderTable();

    } catch (error) {

        // Displays the error in the browser's developer console.
        console.error("Could not load projects:", error);

        // Displays an error message and makes the retry button visible.
        showStatus("Could not load project data. Please try again.", true);
    }
}

// Listens for typing inside the project search field.
// Every time the user types, the table is updated.
dataSearch.addEventListener("input", renderTable);

// Listens for a click on the retry button.
// Clicking it attempts to load the project data again.
dataRetry.addEventListener("click", loadProjects);

// Calls the function immediately so projects load when the page opens.
loadProjects();


// SKILLS ANIMATION USING JQUERY

// $(function() {}) runs this code when the HTML document is ready.
// This makes sure the HTML elements exist before we work with them.
$(function () {

    // Selects the HTML element with the id "skills".
    // The $ sign means this is a jQuery object.
    const $skillsSection = $("#skills");

    // Selects every list item (li) inside an element with class "skills-list".
    const $chips = $(".skills-list li");


    // This function controls when the skills animation happens.
    function animateSkills() {

        // Gets the distance the page has been scrolled from the top
        // and adds the height of the browser window.
        // This gives us the bottom position of the visible screen.
        const windowBottom = $(window).scrollTop() + $(window).height();

        // Gets the vertical position of the skills section on the page.
        const skillsTop = $skillsSection.offset().top;


        // Checks whether the bottom of the visible screen has moved
        // past the top of the skills section plus 100 pixels.
        if (windowBottom > skillsTop + 100) {

            // each() goes through every selected skill list item.
            // index represents the position of each item, starting at 0.
            $chips.each(function (index) {

                // $(this) refers to the current skill item being processed.
                $(this)

                    // Stops any animation that is currently running.
                    // true clears queued animations as well.
                    .stop(true)

                    // Delays each skill's animation.
                    // index * 120 means each item starts 120 milliseconds
                    // after the previous item.
                    .delay(index * 120)

                    // Animates the skill item.
                    .animate({

                        // Changes opacity to 1, making the item visible.
                        opacity: 1,

                        // Moves the item to its original vertical position.
                        top: 0

                    // The animation takes 400 milliseconds.
                    }, 400);
            });

        } else {

            // If the skills section is not in the required visible area,
            // stop any running animations and reset the skill items.
            $chips.stop(true).css({

                // Makes the skill items invisible.
                opacity: 0,

                // Moves the skill items 25 pixels down.
                top: 25
            });
        }
    }

    // Detects when the user scrolls the page.
    // Every scroll triggers the animateSkills() function.
    $(window).on("scroll", animateSkills);

    // Runs the function once immediately when the page is ready.
    // This checks whether the skills section is already visible.
    animateSkills();
});


// AJAX TECHNOLOGY TABLE
// This section retrieves JavaScript-related packages from the npm Registry.

// $(document).ready() waits until the HTML document is fully loaded.
$(document).ready(function () {

    // Stores the API address that provides information about npm packages.
    const apiUrl = "https://registry.npmjs.org/-/v1/search?text=keywords%3Ajavascript&size=100";

    // Controls how many technologies are displayed on each page.
    const rowsPerPage = 10;

    // An empty array that will store the technologies retrieved from the API.
    let technologies = [];

    // Keeps track of the page the user is currently viewing.
    let currentPage = 1;


    // Selects the HTML elements used by this technology table.

    const $search = $("#technology-search");
    const $category = $("#technology-category");
    const $sort = $("#technology-sort");
    const $table = $("#technology-table");
    const $body = $("#technology-body");
    const $status = $("#technology-status");
    const $message = $("#technology-message");
    const $retry = $("#technology-retry");
    const $pagination = $("#technology-pagination");
    const $pageInfo = $("#technology-page-info");
    const $previous = $("#technology-previous");
    const $next = $("#technology-next");


    // Displays a status message, such as loading or an error.
    function showStatus(message, showRetry) {

        // Places the message inside the status message element.
        $message.text(message);

        // Shows the retry button when showRetry is true.
        // Hides it when showRetry is false.
        $retry.toggleClass("is-hidden", !showRetry);

        // Makes the status area visible.
        $status.removeClass("is-hidden");

        // Hides the technology table.
        $table.addClass("is-hidden");

        // Hides the pagination controls.
        $pagination.addClass("is-hidden");
    }


    // Hides the status message and displays the technology table.
    function hideStatus() {

        // Hides the status area.
        $status.addClass("is-hidden");

        // Makes the technology table visible.
        $table.removeClass("is-hidden");
    }


    // Determines which category a technology belongs to.
    // packageInfo contains information about one npm package.
    function getCategory(packageInfo) {

        // Gets the package keywords.
        // If keywords do not exist, an empty array is used.
        // map() changes every keyword to lowercase.
        const words = (packageInfo.keywords || []).map(word => word.toLowerCase());

        // Gets the package name and converts it to lowercase.
        const name = packageInfo.name.toLowerCase();

        // Combines all keywords and the package name into one string.
        // This makes it easier to search for matching words.
        const allTerms = words.join(" ") + " " + name;


        // Regular expressions (the text between / /) check whether
        // certain words appear in allTerms.

        // Checks for frontend-related technologies.
        if (/react|vue|angular|svelte|frontend|ui|component|css/.test(allTerms)) {
            return "Frontend";
        }

        // Checks for backend-related technologies.
        if (/express|server|backend|api|http|node/.test(allTerms)) {
            return "Backend";
        }

        // Checks for testing tools.
        if (/test|testing|jest|vitest|cypress|playwright/.test(allTerms)) {
            return "Testing";
        }

        // Checks for build tools and developer tools.
        if (/build|bundler|webpack|vite|babel|eslint|prettier|cli|compiler/.test(allTerms)) {
            return "Build & Developer Tools";
        }

        // Checks for TypeScript-related technologies.
        if (/typescript|type.?script|tsc/.test(allTerms)) {
            return "TypeScript";
        }

        // Checks for database-related technologies.
        if (/database|sql|mongo|redis|orm/.test(allTerms)) {
            return "Database";
        }

        // If none of the conditions above match,
        // the package is placed in the general JavaScript category.
        return "JavaScript Ecosystem";
    }

 // This function retrieves technology information from the npm Registry.
function loadTechnologies() {

    // Displays a loading message while the API request is running.
    showStatus("Loading developer technologies from npm...", false);

    // Clears the existing table rows.
    $body.empty();

    // $.ajax() sends a request to an external API.
    $.ajax({

        // The API address stored earlier in apiUrl.
        url: apiUrl,

        // GET means we are requesting information from the API.
        method: "GET",

        // Tells jQuery that the response will be JSON data.
        dataType: "json",

        // success runs when the API request succeeds.
        success: function (data) {

            // data.objects contains the packages returned by npm.
            // map() goes through each package and creates a new object
            // containing only the information our table needs.
            technologies = data.objects.map(function (item) {

                // Gets the package information from the current result.
                const packageInfo = item.package;

                // return sends this new object back into the technologies array.
                return {

                    // Stores the package name.
                    name: packageInfo.name,

                    // Stores the package version.
                    // || means OR: if no version exists, use "Not listed".
                    version: packageInfo.version || "Not listed",

                    // Stores the package description.
                    // If no description exists, use a default message.
                    description: packageInfo.description || "No description provided.",

                    // Calls getCategory() to determine the package category.
                    category: getCategory(packageInfo),

                    // Creates a link to the package on the npm website.
                    // encodeURIComponent() makes the package name safe to use in a URL.
                    url: "https://www.npmjs.com/package/" + encodeURIComponent(packageInfo.name),

                    // Stores the package keywords.
                    // If keywords do not exist, an empty array is used.
                    keywords: packageInfo.keywords || []
                };
            });

            // Resets the table to the first page after loading new data.
            currentPage = 1;

            // Creates the category options in the dropdown.
            populateCategories();

            // Checks whether the API returned fewer than 50 technologies.
            if (technologies.length < 50) {

                // Displays a warning and gives the user an option to retry.
                showStatus("The API returned fewer than 50 results. Try refreshing the data.", true);

                // Stops the function here.
                return;
            }

            // Displays the technologies in the table.
            renderTechnologies();
        },

        // error runs if the API request fails.
        error: function (xhr, status, error) {

            // Displays the error in the browser console.
            console.error("Could not load developer technologies:", error);

            // Displays an error message and allows the user to retry.
            showStatus("Could not load technologies. Check your internet connection and try again.", true);
        }
    });
}


// This function creates the category dropdown options.
function populateCategories() {

    // technologies.map() collects the category from every technology.
    // new Set() removes duplicate categories.
    // The spread operator (...) converts the Set back into an array.
    // sort() arranges the categories alphabetically.
    const categories = [...new Set(technologies.map(item => item.category))].sort();

    // Removes the old dropdown options.
    $category.empty();

    // Adds the default option that allows all categories to be displayed.
    $category.append($("<option>").val("").text("All categories"));

    // Goes through each category and adds it to the dropdown.
    categories.forEach(function (item) {

        // Creates a new option and sets both its value and visible text.
        $category.append($("<option>").val(item).text(item));
    });
}


// This function searches and filters the technologies.
function getFilteredTechnologies() {

    // Gets the search text entered by the user.
    // trim() removes extra spaces.
    // toLowerCase() makes the search case-insensitive.
    const searchText = $search.val().trim().toLowerCase();

    // Gets the category selected in the dropdown.
    const selectedCategory = $category.val();

    // filter() creates a new array containing only matching technologies.
    let filtered = technologies.filter(function (item) {

        // Combines the technology name, description, category and keywords.
        // This allows the search box to search through all these fields.
        const searchableText = (
            item.name + " " + item.description + " " +
            item.category + " " + item.keywords.join(" ")
        ).toLowerCase();

        // Checks whether the technology contains the search text.
        const matchesSearch = searchableText.includes(searchText);

        // Checks whether the selected category matches the technology.
        // If selectedCategory is empty, all categories are allowed.
        const matchesCategory = selectedCategory === "" || item.category === selectedCategory;

        // A technology must match BOTH conditions to be included.
        return matchesSearch && matchesCategory;
    });

    // Checks whether the user selected descending alphabetical order.
    if ($sort.val() === "name-desc") {

        // Sorts the technology names from Z to A.
        filtered.sort((a, b) => b.name.localeCompare(a.name));

    } else {

        // Otherwise, sorts the technology names from A to Z.
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    // Sends the filtered and sorted array back to the function that called this one.
    return filtered;
}
  // This function displays the technologies in the table, one page at a time.
    function renderTechnologies() {

        // Gets the technologies that match the search and category, already sorted.
        const filtered = getFilteredTechnologies();

        // Calculates how many pages are needed.
        // Math.ceil() rounds up, so 41 results with 10 per page gives 5 pages.
        // Math.max() makes sure there is always at least 1 page.
        const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));

        // If the current page no longer exists (for example after filtering),
        // move back to the last available page.
        if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        // Calculates the position of the first item on this page.
        // Arrays start at 0, so page 1 starts at 0 and page 2 starts at 10.
        const startIndex = (currentPage - 1) * rowsPerPage;

        // slice() copies only the items that belong on the current page.
        const pageItems = filtered.slice(startIndex, startIndex + rowsPerPage);

        // Clears the existing table rows.
        $body.empty();

        // Checks whether nothing matched the search or filter.
        if (filtered.length === 0) {

            // Hides the status message and shows the table.
            hideStatus();

            // Adds one row containing a "no results" message.
            $body.append(
                $("<tr>").append(
                    // colspan 5 makes the cell stretch across all five columns.
                    $("<td>").attr("colspan", 5).text("No technologies match your search or filter.")
                )
            );

            // Hides the pagination because there are no pages to move through.
            $pagination.addClass("is-hidden");

            // Stops the function here.
            return;
        }

        // Goes through each technology on the current page and builds its row.
        pageItems.forEach(function (item) {

            // Creates a new table row.
            const $row = $("<tr>");

            // Creates the cell for the package name.
            // data-label is useful for responsive table styling.
            const $name = $("<td>")
                .addClass("technology-name")
                .attr("data-label", "Technology / Package")
                .text(item.name);

            // Creates the cell for the category, shown inside a <span> label.
            // This $category is a new local variable, separate from the dropdown.
            const $category = $("<td>")
                .attr("data-label", "Category")
                .append($("<span>").addClass("category-label").text(item.category));

            // Creates the cell for the latest version number.
            const $version = $("<td>")
                .attr("data-label", "Latest Version")
                .text(item.version);

            // Creates the cell for the package description.
            const $description = $("<td>")
                .addClass("technology-description")
                .attr("data-label", "Description")
                .text(item.description);

            // Creates a link to the package on the npm website.
            // target="_blank" opens it in a new tab.
            // rel="noopener" stops the new tab from controlling this page.
            const $link = $("<a>")
                .attr("href", item.url)
                .attr("target", "_blank")
                .attr("rel", "noopener")
                .text("View package");

            // Creates the cell that holds the link.
            const $linkCell = $("<td>")
                .attr("data-label", "npm")
                .append($link);

            // Adds all five cells to the row, in column order.
            $row.append($name, $category, $version, $description, $linkCell);

            // Adds the completed row to the table body.
            $body.append($row);
        });

        // Hides the status message and shows the table.
        hideStatus();

        // Calculates the number of the first item shown (counting from 1).
        const firstItem = startIndex + 1;

        // Calculates the number of the last item shown.
        // Math.min() stops it going past the total on the last page.
        const lastItem = Math.min(startIndex + rowsPerPage, filtered.length);

        // Displays which items and which page the user is viewing.
        $pageInfo.text(
            "Showing " + firstItem + "–" + lastItem + " of " + filtered.length +
            " technologies | Page " + currentPage + " of " + totalPages
        );

        // Disables "Previous" on the first page and "Next" on the last page.
        $previous.prop("disabled", currentPage === 1);
        $next.prop("disabled", currentPage === totalPages);

        // Makes the pagination controls visible.
        $pagination.removeClass("is-hidden");
    }

    // Runs every time the user types in the search box.
    $search.on("input", function () {

        // Goes back to page 1 because the results have changed.
        currentPage = 1;
        renderTechnologies();
    });

    // Runs when the user picks a different category.
    $category.on("change", function () {
        currentPage = 1;
        renderTechnologies();
    });

    // Runs when the user changes the sort order.
    $sort.on("change", function () {
        currentPage = 1;
        renderTechnologies();
    });

    // Runs when the "Previous" button is clicked.
    $previous.on("click", function () {

        // Only goes back if this is not the first page.
        if (currentPage > 1) {

            // -- subtracts 1 from the page number.
            currentPage--;
            renderTechnologies();
        }
    });

    // Runs when the "Next" button is clicked.
    $next.on("click", function () {

        // Recalculates the number of pages for the current results.
        const totalPages = Math.ceil(getFilteredTechnologies().length / rowsPerPage);

        // Only moves forward if this is not the last page.
        if (currentPage < totalPages) {

            // ++ adds 1 to the page number.
            currentPage++;
            renderTechnologies();
        }
    });

    // Reloads the data when either the refresh or retry button is clicked.
    $("#refresh-technologies, #technology-retry").on("click", loadTechnologies);

    // Loads the technologies as soon as the page opens.
    loadTechnologies();
});