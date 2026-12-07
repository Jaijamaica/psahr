# PeopleCore HR

Build a clean, modern, responsive Mini Human Resource Information System (HRIS) inspired by the Next-Gen Digital Employee Management System.

SYSTEM OBJECTIVE

Create a centralized employee information management system for an organization. The system must allow HR personnel to maintain, organize, search, view, and update employee records efficiently.

IMPORTANT: This is an MVP. Only build TWO functional modules:

Dashboard

Employees

Do not build payroll, attendance, leave management, training management, memo management, recruitment, or other modules.

1. DESIGN AND LAYOUT

Professional, modern HRIS interface.

Clean white/light gray background.

Soft pink accent color for buttons and highlights.

Rounded cards, subtle shadows, and readable typography.

Responsive for desktop, tablet, and mobile.

Left sidebar navigation with only:

Dashboard

Employees

Settings (basic system settings only)

Top navigation with page title, notification icon, and user profile.

Use a consistent layout throughout the application.

2. DASHBOARD

Create a functional dashboard with the following summary cards:

Total Employees

Active Employees

Inactive Employees

Permanent Employees

Contractual/COS Employees

Include the following sections:

Employee distribution by department.

Employee distribution by employment status.

Recently Added Employees.

Upcoming Employee Birthdays.

Recently Updated Employee Records.

All dashboard figures and charts must automatically update based on the employee database.

3. EMPLOYEE DIRECTORY

Create an employee management page with:

Employee table columns:

Employee Photo

Employee ID

Full Name

Position

Department/Section

Employment Status

Employment Type

Actions

Functional features:

Add Employee

View Employee

Edit Employee

Archive Employee

Search by employee name, ID, or position.

Filter by department, employment status, and employment type.

Sort employee records.

Pagination.

Export employee records to CSV/Excel.

4. ADD/EDIT EMPLOYEE FORM

Organize the form into the following sections:

A. PERSONAL INFORMATION

Employee ID (unique and required)

First Name

Middle Name

Last Name

Suffix

Profile Photo

Date of Birth

Sex

Civil Status

Personal Email

Contact Number

Complete Address

Emergency Contact Person

Emergency Contact Number

B. EMPLOYMENT INFORMATION

Position Title

Salary Grade

Department/Section

Employment Type (Permanent, Casual, Contractual, COS, JO)

Employment Status (Active, Inactive, Separated, Retired)

Date Hired

Office Assignment

Immediate Supervisor

C. GOVERNMENT INFORMATION

GSIS Number

PhilHealth Number

Pag-IBIG Number

TIN

SSS Number

D. EDUCATIONAL BACKGROUND

Highest Educational Attainment

Degree/Course

School/University

Year Graduated

E. WORK EXPERIENCE

Previous Employer

Previous Position

Inclusive Dates

F. REQUIREMENTS AND DOCUMENTS

Document Name

Upload File

Date Submitted

Document Status (Submitted, Pending, Expired)

5. EMPLOYEE PROFILE

When an employee is selected, display a dedicated profile page with:

Employee photo and full name.

Position and department.

Employee ID.

Employment status badge.

Employment type.

Date hired.

Years of service.

Contact information.

Provide tabs for:

Overview

Personal Information

Employment Information

Government IDs

Education and Work Experience

Requirements and Documents

Include Edit Profile and Print Employee Profile buttons.

6. IMPORTANT FUNCTIONAL REQUIREMENTS

All employee records must be connected to one centralized database.

Adding an employee must automatically update the employee directory and dashboard.

Editing an employee must update all relevant information.

Employee ID must be unique.

Required fields must have validation.

Include confirmation dialogs before archiving records.

Archived employees must not be counted as active employees.

Uploaded documents must be associated with the correct employee.

Avoid duplicate employee records.

7. DEVELOPMENT PRIORITIES

Build the system in a simple and efficient way to minimize unnecessary complexity.

Reuse components and forms.

Do not create unnecessary pages.

Do not add features outside the requested scope.

Use the existing project configuration and framework.

If Supabase is already connected, use it for database and file storage.

If no backend is configured, first create the complete functional UI using realistic fictional sample records and local persistence. Do not introduce additional paid services.

Keep the code organized and easy to maintain.

FINAL EXPECTATION

Deliver a working Mini HRIS with a functional Dashboard, Employee Directory, Add/Edit Employee Form, and Employee Profile.

Prioritize functionality, simplicity, data accuracy, and ease of use over decorative features.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1965d245-9ca4-5a4e-9ddf-f538be7222f3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
