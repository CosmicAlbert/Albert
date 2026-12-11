// Display the current year automatically in the footer.
document.getElementById("year").textContent = new Date().getFullYear();

// Dark mode
const themeButton = document.getElementById("theme-toggle");

function applyTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);
    themeButton.textContent = isDark ? "Light Mode" : "Dark Mode";
}

let savedTheme = null;

try {
    savedTheme = localStorage.getItem("theme");
} catch (error) {
    savedTheme = null;
}

applyTheme(savedTheme === "dark");

themeButton.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark-mode");
    applyTheme(isDark);

    try {
        localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch (error) {
        // Local storage may be unavailable in some browser settings.
    }
});


// Existing project table: loads data from your own projects.json file.
const dataTable = document.getElementById("data-table");
const dataBody = document.getElementById("data-body");
const dataStatus = document.getElementById("data-status");
const dataMessage = document.getElementById("data-message");
const dataRetry = document.getElementById("data-retry");
const dataSearch = document.getElementById("data-search");
const dataCount = document.getElementById("data-count");

let projects = [];

function showStatus(message, showRetry) {
    dataMessage.textContent = message;
    dataRetry.classList.toggle("is-hidden", !showRetry);
    dataStatus.classList.remove("is-hidden");
    dataTable.classList.add("is-hidden");
}

function hideStatus() {
    dataStatus.classList.add("is-hidden");
    dataTable.classList.remove("is-hidden");
}

function renderTable() {
    const query = dataSearch.value.trim().toLowerCase();

    const filteredProjects = projects.filter((project) => {
        return (
            project.name.toLowerCase().includes(query) ||
            project.description.toLowerCase().includes(query)
        );
    });

    dataBody.textContent = "";

    dataCount.textContent =
        filteredProjects.length + " of " + projects.length + " projects";

    if (filteredProjects.length === 0) {
        showStatus("No projects match your search.", false);
        return;
    }

    hideStatus();

    filteredProjects.forEach((project) => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = project.name;
        nameCell.setAttribute("data-label", "Project");

        const imageCell = document.createElement("td");
        imageCell.setAttribute("data-label", "Screenshot");

        const image = document.createElement("img");
        image.src = project.image;
        image.alt = project.name + " screenshot";
        image.className = "project-preview";

        imageCell.appendChild(image);

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = project.description;
        descriptionCell.setAttribute("data-label", "Description");

        row.appendChild(nameCell);
        row.appendChild(imageCell);
        row.appendChild(descriptionCell);

        dataBody.appendChild(row);
    });
}

async function loadProjects() {
    showStatus("Loading projects...", false);
    dataCount.textContent = "";

    try {
        const response = await fetch("data/projects.json");

        if (!response.ok) {
            throw new Error("Request failed with status " + response.status);
        }

        projects = await response.json();
        renderTable();

    } catch (error) {
        console.error("Could not load projects:", error);
        showStatus("Could not load project data. Please try again.", true);
    }
}

dataSearch.addEventListener("input", renderTable);
dataRetry.addEventListener("click", loadProjects);
loadProjects();


// Skills animation using jQuery.
$(function () {
    const $skillsSection = $("#skills");
    const $chips = $(".skills-list li");

    function animateSkills() {
        const windowBottom = $(window).scrollTop() + $(window).height();
        const skillsTop = $skillsSection.offset().top;

        if (windowBottom > skillsTop + 100) {
            $chips.each(function (index) {
                $(this)
                    .stop(true)
                    .delay(index * 120)
                    .animate({
                        opacity: 1,
                        top: 0
                    }, 400);
            });
        } else {
            $chips.stop(true).css({
                opacity: 0,
                top: 25
            });
        }
    }

    $(window).on("scroll", animateSkills);
    animateSkills();
});


// AJAX TECHNOLOGY TABLE: retrieves JavaScript-related packages from the npm Registry.
$(document).ready(function () {
    const apiUrl = "https://registry.npmjs.org/-/v1/search?text=keywords%3Ajavascript&size=100";
    const rowsPerPage = 10;

    let technologies = [];
    let currentPage = 1;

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

    function showStatus(message, showRetry) {
        $message.text(message);
        $retry.toggleClass("is-hidden", !showRetry);
        $status.removeClass("is-hidden");
        $table.addClass("is-hidden");
        $pagination.addClass("is-hidden");
    }

    function hideStatus() {
        $status.addClass("is-hidden");
        $table.removeClass("is-hidden");
    }

    function getCategory(packageInfo) {
        const words = (packageInfo.keywords || []).map(word => word.toLowerCase());
        const name = packageInfo.name.toLowerCase();
        const allTerms = words.join(" ") + " " + name;

        if (/react|vue|angular|svelte|frontend|ui|component|css/.test(allTerms)) {
            return "Frontend";
        }

        if (/express|server|backend|api|http|node/.test(allTerms)) {
            return "Backend";
        }

        if (/test|testing|jest|vitest|cypress|playwright/.test(allTerms)) {
            return "Testing";
        }

        if (/build|bundler|webpack|vite|babel|eslint|prettier|cli|compiler/.test(allTerms)) {
            return "Build & Developer Tools";
        }

        if (/typescript|type.?script|tsc/.test(allTerms)) {
            return "TypeScript";
        }

        if (/database|sql|mongo|redis|orm/.test(allTerms)) {
            return "Database";
        }

        return "JavaScript Ecosystem";
    }

    function loadTechnologies() {
        showStatus("Loading developer technologies from npm...", false);
        $body.empty();

        $.ajax({
            url: apiUrl,
            method: "GET",
            dataType: "json",
            success: function (data) {
                technologies = data.objects.map(function (item) {
                    const packageInfo = item.package;

                    return {
                        name: packageInfo.name,
                        version: packageInfo.version || "Not listed",
                        description: packageInfo.description || "No description provided.",
                        category: getCategory(packageInfo),
                        url: "https://www.npmjs.com/package/" + encodeURIComponent(packageInfo.name),
                        keywords: packageInfo.keywords || []
                    };
                });

                currentPage = 1;
                populateCategories();

                if (technologies.length < 50) {
                    showStatus("The API returned fewer than 50 results. Try refreshing the data.", true);
                    return;
                }

                renderTechnologies();
            },
            error: function (xhr, status, error) {
                console.error("Could not load developer technologies:", error);
                showStatus("Could not load technologies. Check your internet connection and try again.", true);
            }
        });
    }

    function populateCategories() {
        const categories = [...new Set(technologies.map(item => item.category))].sort();

        $category.empty();
        $category.append($("<option>").val("").text("All categories"));

        categories.forEach(function (item) {
            $category.append($("<option>").val(item).text(item));
        });
    }

    function getFilteredTechnologies() {
        const searchText = $search.val().trim().toLowerCase();
        const selectedCategory = $category.val();

        let filtered = technologies.filter(function (item) {
            const searchableText = (
                item.name + " " + item.description + " " +
                item.category + " " + item.keywords.join(" ")
            ).toLowerCase();

            const matchesSearch = searchableText.includes(searchText);
            const matchesCategory = selectedCategory === "" || item.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        if ($sort.val() === "name-desc") {
            filtered.sort((a, b) => b.name.localeCompare(a.name));
        } else {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        }

        return filtered;
    }

    function renderTechnologies() {
        const filtered = getFilteredTechnologies();
        const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));

        if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        const startIndex = (currentPage - 1) * rowsPerPage;
        const pageItems = filtered.slice(startIndex, startIndex + rowsPerPage);

        $body.empty();

        if (filtered.length === 0) {
            hideStatus();
            $body.append(
                $("<tr>").append(
                    $("<td>").attr("colspan", 5).text("No technologies match your search or filter.")
                )
            );
            $pagination.addClass("is-hidden");
            return;
        }

        pageItems.forEach(function (item) {
            const $row = $("<tr>");

            const $name = $("<td>")
                .addClass("technology-name")
                .attr("data-label", "Technology / Package")
                .text(item.name);

            const $category = $("<td>")
                .attr("data-label", "Category")
                .append($("<span>").addClass("category-label").text(item.category));

            const $version = $("<td>")
                .attr("data-label", "Latest Version")
                .text(item.version);

            const $description = $("<td>")
                .addClass("technology-description")
                .attr("data-label", "Description")
                .text(item.description);

            const $link = $("<a>")
                .attr("href", item.url)
                .attr("target", "_blank")
                .attr("rel", "noopener")
                .text("View package");

            const $linkCell = $("<td>")
                .attr("data-label", "npm")
                .append($link);

            $row.append($name, $category, $version, $description, $linkCell);
            $body.append($row);
        });

        hideStatus();

        const firstItem = startIndex + 1;
        const lastItem = Math.min(startIndex + rowsPerPage, filtered.length);

        $pageInfo.text(
            "Showing " + firstItem + "–" + lastItem + " of " + filtered.length +
            " technologies | Page " + currentPage + " of " + totalPages
        );

        $previous.prop("disabled", currentPage === 1);
        $next.prop("disabled", currentPage === totalPages);
        $pagination.removeClass("is-hidden");
    }

    $search.on("input", function () {
        currentPage = 1;
        renderTechnologies();
    });

    $category.on("change", function () {
        currentPage = 1;
        renderTechnologies();
    });

    $sort.on("change", function () {
        currentPage = 1;
        renderTechnologies();
    });

    $previous.on("click", function () {
        if (currentPage > 1) {
            currentPage--;
            renderTechnologies();
        }
    });

    $next.on("click", function () {
        const totalPages = Math.ceil(getFilteredTechnologies().length / rowsPerPage);

        if (currentPage < totalPages) {
            currentPage++;
            renderTechnologies();
        }
    });

    $("#refresh-technologies, #technology-retry").on("click", loadTechnologies);

    loadTechnologies();
});
