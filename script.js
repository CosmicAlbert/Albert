
// Display the current year automatically in the footer.
document.getElementById("year").textContent = new Date().getFullYear();

// Get the dark mode toggle button from the HTML.
const themeButton = document.getElementById("theme-toggle");

// This function applies either dark mode or light mode.
function applyTheme(isDark) {

    // Add or remove the dark-mode class from the body.
    document.body.classList.toggle("dark-mode", isDark);

    // Change the button text depending on the selected theme.
    themeButton.textContent = isDark ? "Light Mode" : "Dark Mode";
}

// Create a variable to store the previously saved theme.
let savedTheme = null;

try {

    // Get the saved theme from the browser's local storage.
    savedTheme = localStorage.getItem("theme");

} catch (error) {

    // If local storage is unavailable, use the default theme.
    savedTheme = null;
}

// Apply the saved theme when the page loads.
applyTheme(savedTheme === "dark");

// Listen for clicks on the theme toggle button.
themeButton.addEventListener("click", () => {

    // Check if dark mode is currently disabled.
    // If it is, enable dark mode. Otherwise, disable it.
    const isDark = !document.body.classList.contains("dark-mode");

    // Apply the selected theme.
    applyTheme(isDark);

    try {

        // Save the selected theme so it remains after refreshing.
        localStorage.setItem("theme", isDark ? "dark" : "light");

    } catch (error) {
        // Do nothing if the browser cannot save the theme.
    }
});


// Get the HTML elements needed for the project data table.
const dataTable = document.getElementById("data-table");
const dataBody = document.getElementById("data-body");
const dataStatus = document.getElementById("data-status");
const dataMessage = document.getElementById("data-message");
const dataRetry = document.getElementById("data-retry");
const dataSearch = document.getElementById("data-search");
const dataCount = document.getElementById("data-count");

// Create an empty array to store the project information.
let projects = [];

// This function displays a message when data is loading or an error occurs.
function showStatus(message, showRetry) {

    // Display the message inside the HTML.
    dataMessage.textContent = message;

    // Show or hide the retry button depending on the situation.
    dataRetry.classList.toggle("is-hidden", !showRetry);

    // Make the status message visible.
    dataStatus.classList.remove("is-hidden");

    // Hide the project table while displaying the status.
    dataTable.classList.add("is-hidden");
}

// This function hides the status message and displays the table.
function hideStatus() {
    dataStatus.classList.add("is-hidden");
    dataTable.classList.remove("is-hidden");
}

// This function filters the projects and displays them in the table.
function renderTable() {

    // Get the search text, remove unnecessary spaces and convert it to lowercase.
    const query = dataSearch.value.trim().toLowerCase();

    // Filter the projects based on their names or descriptions.
    const filteredProjects = projects.filter((project) => {
        return (
            project.name.toLowerCase().includes(query) ||
            project.description.toLowerCase().includes(query)
        );
    });

    // Clear the existing table rows before displaying new results.
    dataBody.textContent = "";

    // Display how many projects match the search.
    dataCount.textContent =
        filteredProjects.length + " of " + projects.length + " projects";

    // Check if the search returned any projects.
    if (filteredProjects.length === 0) {

        // Display a message if no projects match the search.
        showStatus("No projects match your search.", false);
        return;
    }

    // Hide the status message and show the project table.
    hideStatus();

    // Loop through each filtered project and create a table row.
    filteredProjects.forEach((project) => {

        // Create a new table row.
        const row = document.createElement("tr");

        // Create a table cell for the project name.
        const nameCell = document.createElement("td");
        nameCell.textContent = project.name;
        nameCell.setAttribute("data-label", "Project");

        // Create a table cell for the project screenshot.
        const imageCell = document.createElement("td");
        imageCell.setAttribute("data-label", "Screenshot");

        // Create an image element for the project.
        const image = document.createElement("img");

        // Set the image source using the image path from the JSON file.
        image.src = project.image;

        // Add alternative text describing the image.
        image.alt = project.name + " screenshot";

        // Assign a CSS class to style the image.
        image.className = "project-preview";

        // Place the image inside its table cell.
        imageCell.appendChild(image);

        // Create a table cell for the project description.
        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = project.description;
        descriptionCell.setAttribute("data-label", "Description");

        // Add all three cells to the table row.
        row.appendChild(nameCell);
        row.appendChild(imageCell);
        row.appendChild(descriptionCell);

        // Add the completed row to the table body.
        dataBody.appendChild(row);

    });
}

// This asynchronous function loads project information from the JSON file.
async function loadProjects() {

    // Display a loading message while the data is being fetched.
    showStatus("Loading projects...", false);

    // Clear the previous project count.
    dataCount.textContent = "";

    try {

        // Fetch the project information from the JSON file.
        const response = await fetch("data/projects.json");

        // Check if the request was successful.
        if (!response.ok) {
            throw new Error("Request failed with status " + response.status);
        }

        // Convert the JSON response into JavaScript data.
        projects = await response.json();

        // Display the loaded projects in the table.
        renderTable();

    } catch (error) {

        // Display the error in the browser console for debugging.
        console.error("Could not load projects:", error);

        // Show an error message and allow the user to retry.
        showStatus("Could not load project data. Please try again.", true);
    }
}

// Listen for typing in the search field and update the table.
dataSearch.addEventListener("input", renderTable);

// Listen for clicks on the retry button and load the projects again.
dataRetry.addEventListener("click", loadProjects);

// Load the project information automatically when the page opens.
loadProjects();


// Run this code when the HTML document is fully loaded.
$(function () {

    // Select the skills section using its ID.
    const $skillsSection = $("#skills");

    // Select all the individual skills inside the skills list.
    const $chips = $(".skills-list li");

    // This function controls when the skills animation should happen.
    function animateSkills() {

        // Calculate the bottom position of the visible browser window.
        const windowBottom = $(window).scrollTop() + $(window).height();

        // Get the position of the skills section from the top of the page.
        const skillsTop = $skillsSection.offset().top;

        // Check if the user has scrolled close enough to the skills section.
        if (windowBottom > skillsTop + 100) {

            // Loop through each skill and animate it.
            $chips.each(function (index) {

                $(this)

                    // Stop any previous animation on the current skill.
                    .stop(true)

                    // Delay each skill slightly to create a staggered effect.
                    .delay(index * 120)

                    // Animate the skill into its visible position.
                    .animate({
                        opacity: 1,
                        top: 0
                    }, 400);

            });

        } else {

            // If the user scrolls away, hide the skills again.
            $chips.stop(true).css({
                opacity: 0,
                top: 25
            });

        }
    }

    // Run the animation function whenever the user scrolls.
    $(window).on("scroll", animateSkills);

    // Check immediately in case the skills section is already visible.
    animateSkills();

});
