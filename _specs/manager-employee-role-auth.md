# Spec for manager-employee-role-auth

branch: claude/feature/manager-employee-role-auth

## Summary
Add authentication and role-based access control to a React application, using Supabase as the backend for both authentication and the database. The app has two roles, **Manager** and **Employee**. Both use the same application, but each role sees different screens and can do different things. The frontend is React only; all backend concerns (user accounts, sessions, role storage, data access rules) are handled by Supabase, with no custom server.

## Functional Requirements
- Users can sign in with email and password through Supabase Authentication.
- Users can sign out from anywhere in the app.
- A user's session persists across page reloads until they sign out or the session expires.
- Every user has exactly one role: `manager` or `employee`. The role is stored in Supabase and tied to the user's account.
- After signing in, the app reads the user's role and makes it available throughout the app.
- Unauthenticated users can only reach the login screen (and password reset, if included). Any other route sends them to login.
- Routes and UI elements are protected by role:
  - Manager-only areas (for example: a team overview, managing employees, viewing all records) are hidden from employees and blocked if an employee goes to the URL directly.
  - Employee areas (for example: their own profile and their own records) are available to employees. Managers can also reach them unless a screen is marked manager-only or employee-only.
- Buttons, menu items and navigation links for actions the current role cannot perform are not shown.
- Permissions are enforced in Supabase, not just in the UI. Database access rules (Row Level Security) make sure:
  - Employees can read and update only their own data.
  - Managers can read (and, where specified, change) data belonging to employees.
  - No user can change their own role.
- Each new regitered user gets employee role by default.
- Only email addresses ending in `@brainster.co` can sign up. This is checked in the form and enforced again in Supabase.
- One manager user should exist only, created later directly in supabase.
- Login errors (wrong credentials, unconfirmed email, network failure) are shown as clear, user-friendly messages.
- While the session and role are still loading, the app shows a loading state instead of flashing protected or login content.

## Possible Edge Cases
- A user's role is changed while they are signed in; the app should pick up the new role on the next sign-in or refresh at the latest.
- An employee manually types a manager-only URL into the browser.
- The session expires while the user is on a protected page.
- The user signs out in one browser tab while other tabs are still open.
- A user exists in Supabase Auth but has no matching role or profile record.
- The role record holds an unexpected value (not `manager` or `employee`).
- The network drops during login or while the role is loading.
- An employee tries to read or change another employee's data by calling Supabase directly (bypassing the UI).
- An employee tries to promote themselves to manager by updating their own role.
- The last remaining manager is demoted or deleted.

## Acceptance Criteria
- A user with valid credentials can sign in and lands on the correct starting screen for their role.
- Invalid credentials show an error, and the user stays on the login screen.
- Reloading the page keeps a signed-in user signed in.
- Signing out clears the session and returns the user to the login screen; protected pages can no longer be reached.
- Employees cannot see manager-only navigation or actions, and going to a manager-only URL redirects them to an "unauthorized" screen or their own home screen.
- Managers can reach all manager features and see employee data as permitted.
- Direct Supabase queries made as an employee cannot return or change other users' data, or change any role.
- A user without a role cannot reach any protected content and sees an explanatory message.
- No protected content flashes on screen before the role has loaded.

## Open Questions
- Which sign-in methods are needed: email/password only, or also magic link or OAuth (Google, Microsoft)?
- Is public self sign-up allowed, or are all accounts created by a manager or administrator? email/pass only
- Can managers create, invite, deactivate or change the role of employees from inside the app, or is that done only in the Supabase dashboard? no
- What specific screens and data does each role need? (The first set of manager-only and employee features has to be defined.) only welcome message for now
- Should managers see all employees, or only employees assigned to them (a team or department structure)? no assignment of employees to managers
- Is a password reset ("forgot password") flow required in this first version? no
- Is a third role (such as admin) likely to be needed later, which would mean the role design should be easy to extend? no
- Which React tooling should be used (for example Vite with React Router)? i don't know.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- The login form submits credentials and shows an error message when sign-in fails.
- A signed-out user who goes to a protected route is redirected to login.
- An employee who goes to a manager-only route is redirected or shown an unauthorized screen.
- A manager can reach manager-only routes.
- Role-based UI hides manager-only navigation and actions for employees and shows them for managers.
- A user with a missing or invalid role gets no access to protected content.
- A loading state shows while the session and role are being resolved.
- Signing out clears the session and redirects to login.

## Design
Look for instructions about how it should look in @examples/auth.md file.