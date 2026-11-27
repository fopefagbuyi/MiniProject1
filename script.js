// Class for storing course information
class Course {
    constructor(data) {
        this.id = data.id ?? "";
        this.title = data.title ?? "Untitled Course";
        this.department = data.department ?? "";
        this.year = data.year ?? "";
        this.credits = data.credits ?? "";
        this.semester = data.semester ?? "";
        this.description = data.description ?? "No description available";
        this.originalData = data;
    }

    getTitle() {
        return this.title;
    }

    getId() {
        return this.id;
    }

    getSemester() {
        return this.semester;
    }

    // Format the course details
    getDetails() {
        return Object.entries(this.originalData)
            .map(([key, value]) => {
                return `${key}: ${value ?? "Not available"}`;
            })
            .join("\n");
    }
}

// Store courses and access HTML elements
let courses = [];

const fileInput = document.getElementById("fileInput");
const errorMessage = document.getElementById("errorMessage");

const departmentFilter = document.getElementById("departmentFilter");
const yearFilter = document.getElementById("yearFilter");
const creditsFilter = document.getElementById("creditsFilter");
const semesterFilter = document.getElementById("semesterFilter");

const sortBy = document.getElementById("sortBy");
const courseList = document.getElementById("courseList");
const courseDetails = document.getElementById("courseDetails");
const courseCount = document.getElementById("courseCount");
const courseSearch = document.getElementById("courseSearch");


fileInput.addEventListener("change", loadFile);

// Read and validate the uploaded file
function loadFile(event) {
    const file = event.target.files[0];

    if (!file) {
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        try {
            const data = JSON.parse(reader.result);

            if (!Array.isArray(data) || data.length === 0) {
                throw new Error("Invalid or empty course data.");
            }

            // Create course objects from valid entries
            courses = data
                .filter(item =>
                    item !== null &&
                    typeof item === "object" &&
                    !Array.isArray(item)
                )
                .map(item => new Course(item));

            if (courses.length === 0) {
                throw new Error("No valid courses found.");
            }

            errorMessage.textContent = "";
            courseDetails.textContent =
                "Select a course to view its details.";

            populateFilters();
            updateCourses();

        } catch (error) {
            clearCourses();
            errorMessage.textContent =
                "Unable to load file: " + error.message;
        }
    };

    reader.onerror = function () {
        clearCourses();
        errorMessage.textContent = "Unable to read the file.";
    };

    reader.readAsText(file);
}

// Clear courses when an error occurs
function clearCourses() {
    courses = [];
    populateFilters();
    displayCourses([]);
    courseDetails.textContent = "No course selected.";
}

// Fill a dropdown with available values
function populateDropdown(dropdown, property) {
    dropdown.innerHTML = "";

    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "All";
    dropdown.appendChild(allOption);

    const values = courses
        .map(course => course[property])
        .filter(value => value !== "" && value != null)
        .map(value => String(value));

    // Remove duplicate values
    const uniqueValues = [...new Set(values)];

    uniqueValues.sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
    );

    uniqueValues.forEach(value => {
        const option = document.createElement("option");

        option.value = value;
        option.textContent = value;

        dropdown.appendChild(option);
    });
}

// Populate all four filters
function populateFilters() {
    populateDropdown(departmentFilter, "department");
    populateDropdown(yearFilter, "year");
    populateDropdown(creditsFilter, "credits");
    populateDropdown(semesterFilter, "semester");
}

// Apply search and selected filters
function filterCourses() {
    const search = courseSearch.value.trim().toLowerCase();

    return courses.filter(course => {
        const matchesSearch =
            String(course.title).toLowerCase().includes(search) ||
            String(course.id).toLowerCase().includes(search);

        const matchesDepartment =
            departmentFilter.value === "" ||
            String(course.department) === departmentFilter.value;

        const matchesYear =
            yearFilter.value === "" ||
            String(course.year) === yearFilter.value;

        const matchesCredits =
            creditsFilter.value === "" ||
            String(course.credits) === creditsFilter.value;

        const matchesSemester =
            semesterFilter.value === "" ||
            String(course.semester) === semesterFilter.value;

        return matchesSearch &&
            matchesDepartment &&
            matchesYear &&
            matchesCredits &&
            matchesSemester;
    });
}

// Convert semesters into numbers for sorting
function semesterValue(semester) {
    const seasons = {
        Winter: 0,
        Spring: 1,
        Summer: 2,
        Fall: 3
    };

    if (typeof semester !== "string") {
        return Infinity;
    }

    const parts = semester.trim().split(" ");

    if (parts.length !== 2) {
        return Infinity;
    }

    const season = parts[0];
    const year = Number(parts[1]);

    // Place invalid semesters at the end
    if (!/^\d{4}$/.test(parts[1]) ||
        !Object.hasOwn(seasons, season)) {
        return Infinity;
    }

    return year * 4 + seasons[season];
}

// Sort courses by the selected option
function sortCourses(courseArray) {
    const sortedCourses = [...courseArray];

    sortedCourses.sort((a, b) => {
        if (sortBy.value === "title") {
            return String(a.getTitle())
                .localeCompare(String(b.getTitle()));
        }

        if (sortBy.value === "id") {
            return String(a.getId()).localeCompare(
                String(b.getId()),
                undefined,
                { numeric: true }
            );
        }

        if (sortBy.value === "semester") {
            const first = semesterValue(a.getSemester());
            const second = semesterValue(b.getSemester());

            if (first === second) {
                return 0;
            }

            return first - second;
        }

        return 0;
    });

    return sortedCourses;
}

// Display courses as clickable buttons
function displayCourses(courseArray) {
    courseList.innerHTML = "";

    courseCount.textContent =
        `${courseArray.length} courses`;

    if (courseArray.length === 0) {
        courseList.textContent = "No courses found.";
        return;
    }

    courseArray.forEach(course => {
        const button = document.createElement("button");

        button.className = "course-item";

        button.textContent =
            `${course.getId()} - ${course.getTitle()}`;

        button.addEventListener("click", function () {
            displayDetails(course);
        });

        courseList.appendChild(button);
    });
}

// Show details of the selected course
function displayDetails(course) {
    courseDetails.textContent = course.getDetails();
    courseDetails.style.whiteSpace = "pre-wrap";
}

// Refresh the course list
function updateCourses() {
    const filteredCourses = filterCourses();
    const sortedCourses = sortCourses(filteredCourses);

    displayCourses(sortedCourses);

    courseDetails.textContent =
        "Select a course to view its details.";
}

// Refresh when a filter or sorting option changes
departmentFilter.addEventListener("change", updateCourses);
yearFilter.addEventListener("change", updateCourses);
creditsFilter.addEventListener("change", updateCourses);
semesterFilter.addEventListener("change", updateCourses);
sortBy.addEventListener("change", updateCourses);
courseSearch.addEventListener("input", updateCourses);

const darkModeBtn = document.getElementById("darkModeBtn");

// Switch between light and dark mode
darkModeBtn.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        darkModeBtn.textContent = "☀ Light Mode";
    } else {
        darkModeBtn.textContent = "☾ Dark Mode";
    }
});