app_name = "lms_pyodide"
app_title = "LMS Pyodide"
app_publisher = "You"
app_email = "you@example.com"
app_description = "Pyodide integration for Frappe LMS"

required_apps = ["lms"]

# Load in website / LMS front-end
website_context = {
    "include_js": ["/assets/lms_pyodide/js/lms_pyodide.js"]
}
