# Product Requirements Document (PRD)

## App Testing Marketplace

**Version:** 1.1\
**Status:** Updated MVP specification\
**Product type:** Web application\
**Primary users:** App owners and testers\
**Authentication:** Firebase Authentication\
**Database:** Supabase PostgreSQL\
**File storage:** Supabase Storage\
**Frontend:** Next.js with TypeScript

------------------------------------------------------------------------

## 1. Product overview

### 1.1 Product vision

Build a web platform where application owners can publish applications
for testing and testers can discover, apply for, and complete testing
assignments.

The platform connects owners with testers through a structured workflow:

**Publish → Discover → Apply → Select → Test → Submit → Review →
Complete**

The product is intended as a portfolio project. It should demonstrate a
complete, realistic marketplace workflow without becoming an extensive
commercial testing platform.

The existing landing page has already been developed and should be
retained.

### 1.2 Problem statement

Application owners need a simple way to recruit testers and collect
feedback on their applications.

Testers need a central place to discover testing opportunities,
understand requirements, and submit their results.

The platform addresses these needs by providing:

-   A directory of testing assignments.
-   A structured tester application process.
-   Owner-controlled tester selection.
-   Private testing instructions for selected testers.
-   Structured feedback submissions.
-   A submission review and revision workflow.

### 1.3 Product objectives

The MVP must allow:

1.  Owners to register and publish testing assignments.
2.  Testers to register, create profiles, and apply.
3.  Owners to review applications and select testers.
4.  Selected testers to access testing instructions.
5.  Testers to submit feedback and optional evidence.
6.  Owners to accept submissions or request revisions.
7.  Both user types to track activity through their dashboards.
8.  Administrators to manage basic platform activity.

### 1.4 Success criteria

The product is successful when an owner can publish an assignment,
select a tester, receive a completed submission, and accept it.

A tester must be able to register, apply, get selected, complete the
assignment, submit feedback, and see the final status.

The complete workflow must function without payment processing or
third-party testing infrastructure.

------------------------------------------------------------------------

## 2. Product scope

### 2.1 MVP features

  -----------------------------------------------------------------------
  Feature                             Description
  ----------------------------------- -----------------------------------
  Authentication                      Registration, login, logout, email
                                      verification, password recovery

  Role-based onboarding               Separate owner and tester
                                      onboarding

  User profiles                       Basic information and role-specific
                                      details

  Assignment management               Create, edit, publish, close, and
                                      archive assignments

  Assignment discovery                Browse, search, filter, and view
                                      assignments

  Applications                        Apply for assignments and review
                                      application status

  Tester selection                    Owners select or reject applicants

  Testing workspace                   Selected testers access
                                      instructions and complete a
                                      checklist

  Feedback submission                 Submit reports, issue descriptions,
                                      and screenshots

  Submission review                   Accept, reject, or request
                                      revisions

  Dashboards                          Track assignments, applications,
                                      and submissions

  Notifications                       In-app notifications for important
                                      status changes

  Administration                      Basic user and assignment
                                      moderation
  -----------------------------------------------------------------------

### 2.2 Out of scope

The MVP will not include:

-   Payment processing, escrow, or tester payouts.
-   Automated browser testing.
-   AI-powered testing or tester matching.
-   Live chat or video calls.
-   Public ratings or reputation scores.
-   Subscription plans.
-   Native mobile applications.
-   Organization accounts or team permissions.
-   Device farms or automated cross-browser testing.
-   Advanced analytics.

Payments are excluded to avoid unnecessary development and integration
work.

------------------------------------------------------------------------

## 3. User roles

### 3.1 App owner

An individual or team that wants an application tested.

Owners can:

-   Create and manage testing assignments.
-   Review tester applications.
-   Select or reject applicants.
-   Provide private testing instructions.
-   Monitor testing progress.
-   Review and accept submissions.
-   Request revisions.

### 3.2 Tester

A user who participates in testing assignments.

Testers can:

-   Create a profile.
-   Discover available assignments.
-   Apply for assignments.
-   Track application status.
-   Access selected assignments.
-   Complete testing checklists.
-   Submit feedback and screenshots.
-   Revise submissions when requested.

### 3.3 Administrator

An administrator manages platform activity.

Administrators can:

-   View registered users.
-   View assignments.
-   Suspend or deactivate accounts.
-   Remove inappropriate listings.
-   View basic platform statistics.

Users cannot register themselves as administrators.

------------------------------------------------------------------------

## 4. User onboarding

### 4.1 Registration flow

1.  User selects Sign Up, Become a Tester, or List Your App.
2.  User signs up with email/password or Google and selects their account role.
3.  Firebase Authentication creates the authentication account.
4.  The user receives an email verification link.
5.  After verification, the user completes role-specific onboarding.
6.  The application creates or updates the user's profile.
7.  The user is redirected to their dashboard.

The user must verify their email before publishing assignments or
applying for assignments.

### 4.2 Tester onboarding

Required information:

  Field                 Description
  --------------------- -------------------------------------------------------------
  Full name             Display name
  Country               Tester location
  Short bio             Brief introduction
  Experience level      Beginner, Intermediate, Experienced
  Skills                Manual testing, usability testing, functional testing, etc.
  Devices               Desktop, Android, iOS
  Preferred platforms   Web, Android, iOS

Optional information:

-   Portfolio link.
-   Professional profile.
-   Preferred testing categories.

After onboarding, the tester is directed to the assignment directory.

### 4.3 Owner onboarding

Required information:

  Field                 Description
  --------------------- ------------------------------
  Full name             Owner's name
  Project name          Company or project name
  Project description   Brief project overview
  Owner type            Individual, Startup, Company

Optional information:

-   Website URL.
-   Preferred contact method.

After onboarding, the owner is directed to the dashboard with a primary
action to create an assignment.

### 4.4 Onboarding rules

-   Users select one role during registration.
-   A user cannot change their role through normal profile settings.
-   Incomplete onboarding can be resumed after login.
-   Completed onboarding should not be repeated.
-   Duplicate email addresses are not allowed.
-   Role-specific pages require a completed profile.

------------------------------------------------------------------------

## 5. Authentication and account management

### 5.1 Authentication provider

Firebase Authentication will manage user identity and authentication.

The MVP will use:

-   Email and password registration.
-   Email verification.
-   Login and logout.
-   Password recovery.
-   Google sign-in.
-   Session management.

### 5.2 Authentication requirements

-   Email addresses must be unique.
-   Passwords must meet minimum security requirements.
-   Unverified users cannot publish assignments or apply.
-   Protected pages require an authenticated session.
-   Users must only access their own private data.
-   Password reset links must expire.
-   Users must be able to log out securely.

### 5.3 Authentication and profile separation

Firebase Authentication stores authentication identities and issues
Firebase ID tokens.

Application-specific information will be stored in a separate
`public.profiles` table.

The profile's text primary key will match the Firebase user ID.

This keeps user identity in Firebase while storing application roles,
onboarding status, and profile information in PostgreSQL.

### 5.4 Session handling

The browser uses Firebase client authentication and sends Firebase ID
tokens to Supabase for database access. The Next.js server verifies
Firebase tokens with the Firebase Admin SDK and uses a secure,
HttpOnly token cookie for protected server-rendered operations.

Authentication state must be checked on the server for protected
operations.

The frontend must not rely solely on local state to determine whether a
user is authorized.

------------------------------------------------------------------------

## 6. Core functionality

### 6.1 Testing assignment creation

Owners can create, edit, publish, close, and archive testing
assignments.

#### Assignment fields

  Field                     Required
  ------------------------- ----------
  Assignment title          Yes
  Application name          Yes
  Application description   Yes
  Testing objective         Yes
  Testing type              Yes
  Supported platform        Yes
  Application URL           Yes
  Testing instructions      Yes
  Requirements              Yes
  Maximum testers           Yes
  Estimated duration        Yes
  Deadline                  Yes
  Reward description        No
  Application questions     No

Supported testing types:

-   Functional testing.
-   Usability testing.
-   Exploratory testing.
-   Compatibility testing.

Supported platforms:

-   Web.
-   Android.
-   iOS.

#### Assignment status

-   Draft
-   Open
-   Closed
-   Archived

Only open assignments can receive applications.

Owners can edit their own assignments but cannot modify assignments
belonging to other owners.

### 6.2 Assignment discovery

Testers can browse assignments that are accepting applications.

Assignment cards display:

-   Title and application name.
-   Testing type.
-   Platform.
-   Estimated duration.
-   Deadline.
-   Available tester slots.
-   Short description.

Testers can search by title or application name and filter by platform,
testing type, and duration.

Assignment details must provide sufficient information for a tester to
decide whether to apply.

Private application URLs and credentials must not be publicly exposed.

### 6.3 Tester applications

Testers can apply for open assignments.

Application fields:

-   Application message.
-   Relevant experience.
-   Device or platform confirmation.
-   Responses to optional owner questions.

Application statuses:

-   Applied
-   Selected
-   Rejected
-   Withdrawn

Rules:

-   A tester cannot apply more than once to the same assignment.
-   A tester cannot apply to their own assignment.
-   A tester cannot apply to a closed assignment.
-   Testers can withdraw applications before selection.
-   Owners can select or reject applicants.
-   The owner cannot select more testers than the assignment capacity.

### 6.4 Tester selection and testing sessions

When an owner selects a tester, the platform creates a testing session.

A testing session represents one tester's participation in one
assignment.

Session statuses:

-   Assigned
-   In Progress
-   Submitted
-   Accepted
-   Revision Requested
-   Rejected
-   Cancelled

Selected testers gain access to the testing workspace.

The owner can view all selected testers and their progress.

Only the selected tester and the assignment owner can access the
session.

### 6.5 Testing workspace

The workspace provides:

-   Assignment information.
-   Testing instructions.
-   Application URL.
-   Private credentials, when required.
-   Testing checklist.
-   Submission form.

Example checklist:

1.  Register a new account.
2.  Navigate to the dashboard.
3.  Create a project.
4.  Edit project details.
5.  Log out and log in again.

Testers can save progress and return to an incomplete session.

### 6.6 Feedback submission

Testers can submit structured feedback.

#### Submission fields

  Field                    Required
  ------------------------ ----------
  Overall feedback         Yes
  Task completion status   Yes
  Issues found             No
  Issue severity           No
  Steps to reproduce       No
  Expected behavior        No
  Actual behavior          No
  Screenshot               No
  Additional comments      No

Issue severity:

-   Low
-   Medium
-   High

A submission can contain multiple issue reports.

Testers can save drafts and submit completed reports.

Submissions must be private and associated with the correct testing
session.

### 6.7 Submission review

Owners can:

-   View submitted feedback.
-   Review issue reports and screenshots.
-   Accept a submission.
-   Request revisions.
-   Reject a submission with a reason.

If a revision is requested:

1.  The owner provides a reason.
2.  The tester receives a notification.
3.  The tester updates the submission.
4.  The tester resubmits it.
5.  The owner reviews the updated submission.

Accepted submissions become read-only.

### 6.8 Dashboards

#### Tester dashboard

Displays:

-   Profile completion status.
-   Available assignments.
-   Pending applications.
-   Selected testing sessions.
-   In-progress assignments.
-   Submissions awaiting review.
-   Accepted submissions.
-   Recent notifications.

Primary action: Browse Assignments.

#### Owner dashboard

Displays:

-   Total assignments.
-   Active assignments.
-   Total applications.
-   Selected testers.
-   Pending submissions.
-   Recently completed assignments.
-   Recent notifications.

Primary action: Create Assignment.

Dashboard data must reflect actual database records.

### 6.9 Notifications

The platform will provide in-app notifications for:

-   New applications.
-   Application selection or rejection.
-   New submissions.
-   Revision requests.
-   Submission acceptance or rejection.
-   Upcoming assignment deadlines.
-   Assignment closure.

Notifications must be associated with the recipient's account and link
to the relevant assignment or submission.

Email notifications are optional.

### 6.10 Basic administration

Administrators can:

-   View registered users.
-   View assignments.
-   Suspend or deactivate accounts.
-   Remove inappropriate listings.
-   View basic platform activity.

Admin access must be protected through server-side authorization.

------------------------------------------------------------------------

## 7. Business rules

### 7.1 Assignment rules

-   Every assignment belongs to one owner.
-   Only open assignments can receive applications.
-   An owner cannot select more testers than the defined capacity.
-   Closing an assignment prevents new applications.
-   Closing an assignment does not automatically cancel selected
    testers.

### 7.2 Application rules

-   Each tester can apply only once per assignment.
-   Only verified testers can apply.
-   Owners can accept or reject applications.
-   Selected testers cannot be selected again for the same assignment.
-   Rejected testers cannot reapply unless the owner explicitly reopens
    the application.

### 7.3 Testing session rules

-   A session is created when a tester is selected.
-   Each session belongs to one tester and one assignment.
-   Only selected testers can access private instructions.
-   A session can have only one active submission at a time.
-   Accepted submissions are read-only.

### 7.4 Submission rules

-   Each submission belongs to one testing session.
-   Overall feedback is required.
-   Issue reports are optional.
-   Owners can accept, reject, or request revisions.
-   Testers cannot accept their own submissions.

------------------------------------------------------------------------

## 8. Updated technical architecture

### 8.1 Technology stack

  Layer              Technology
  ------------------ -------------------------
  Frontend           Next.js
  Language           TypeScript
  UI                 Tailwind CSS, shadcn/ui
  Forms              React Hook Form, Zod
  Authentication     Firebase Authentication
  Database           Supabase PostgreSQL
  Database access    Supabase JavaScript SDK
  File storage       Supabase Storage
  Server-side auth   Firebase Admin SDK
  Deployment         Vercel

### 8.2 Architecture

Firebase Authentication provides email/password and Google identity.
The Next.js application sends Firebase ID tokens to Supabase through the
Supabase JavaScript SDK. Supabase is configured to trust the Firebase
project as a third-party authentication provider.

Supabase provides:

-   PostgreSQL database.
-   Row Level Security.
-   Private file storage.
-   Database access for the application.

Firebase Admin verifies server-side identities and manages trusted
Firebase custom claims. Supabase policies use the Firebase UID from the
verified JWT to scope rows to the signed-in user.

### 8.3 Database access strategy

The application will use Supabase's JavaScript SDK to query PostgreSQL.

The MVP does not require a separate Express backend or Prisma ORM.

For most application operations:

1.  The user performs an action in the Next.js interface.
2.  The application sends the request to Supabase.
3.  Supabase verifies the Firebase ID token against the configured
    Firebase third-party integration.
4.  PostgreSQL applies the relevant RLS policies.
5.  The result is returned to the application.

Sensitive business operations should use server-side logic and database
transactions where appropriate.

### 8.4 File storage

Supabase Storage will store screenshots and testing evidence.

The storage bucket for private evidence must not be publicly accessible.

Files should be accessible only to the assignment owner and the relevant
selected tester.

The application must validate file type and size before accepting
uploads.

------------------------------------------------------------------------

## 9. Database design

The database will use PostgreSQL. Firebase Authentication stores
authentication identities; profile IDs use Firebase's text UIDs.

### 9.1 Profiles

Stores shared user information.

  Field                  Description
  ---------------------- ----------------------------------
  id                     Text; Firebase Authentication user ID
  full_name              User's name
  role                   Owner or Tester
  country                User location
  bio                    Short introduction
  onboarding_completed   Onboarding status
  created_at             Registration timestamp
  updated_at             Last update timestamp

The profile ID must match the Firebase Authentication user ID.

### 9.2 Owner profiles

Stores owner-specific information.

  Field                 Description
  --------------------- ------------------------------
  id                    UUID
  user_id               Reference to Profiles
  project_name          Project or company name
  project_description   Project overview
  owner_type            Individual, Startup, Company
  website_url           Optional website

### 9.3 Tester profiles

Stores tester-specific information.

  Field              Description
  ------------------ -----------------------
  id                 UUID
  user_id            Reference to Profiles
  experience_level   Testing experience
  skills             Testing skills
  devices            Supported devices
  platforms          Preferred platforms
  portfolio_url      Optional portfolio

### 9.4 Testing assignments

  Field                Description
  -------------------- -------------------------------
  id                   UUID
  owner_id             Reference to Profiles
  title                Assignment title
  app_name             Application name
  description          Application description
  objective            Testing objective
  testing_type         Testing category
  platform             Web, Android, or iOS
  application_url      App URL
  instructions         Testing instructions
  requirements         Required skills and devices
  max_testers          Maximum tester capacity
  estimated_duration   Expected testing time
  deadline             Submission deadline
  status               Draft, Open, Closed, Archived
  created_at           Creation timestamp

### 9.5 Applications

  Field           Description
  --------------- ----------------------------------------
  id              UUID
  assignment_id   Reference to Testing Assignments
  tester_id       Reference to Profiles
  message         Application message
  status          Applied, Selected, Rejected, Withdrawn
  applied_at      Application timestamp
  reviewed_at     Review timestamp

A unique database constraint must prevent duplicate applications for the
same tester and assignment.

### 9.6 Testing sessions

  Field            Description
  ---------------- ----------------------------------
  id               UUID
  assignment_id    Reference to Testing Assignments
  tester_id        Reference to Profiles
  application_id   Reference to Applications
  status           Session status
  started_at       Start timestamp
  completed_at     Completion timestamp

### 9.7 Submissions

  Field              Description
  ------------------ -------------------------------
  id                 UUID
  session_id         Reference to Testing Sessions
  overall_feedback   General feedback
  task_results       Checklist results
  status             Submission status
  revision_reason    Optional revision reason
  submitted_at       Submission timestamp
  reviewed_at        Review timestamp

### 9.8 Issue reports

  Field                Description
  -------------------- --------------------------
  id                   UUID
  submission_id        Reference to Submissions
  title                Issue title
  description          Issue details
  severity             Low, Medium, High
  steps_to_reproduce   Reproduction steps
  expected_behavior    Expected result
  actual_behavior      Actual result
  screenshot_path      Supabase Storage path

### 9.9 Notifications

  Field                 Description
  --------------------- -------------------------------------
  id                    UUID
  user_id               Recipient
  title                 Notification title
  message               Notification content
  related_entity_type   Assignment, Application, Submission
  related_entity_id     Related record
  is_read               Read status
  created_at            Creation timestamp

### 9.10 Relationship overview

-   One user has one profile.
-   One owner can create many assignments.
-   One tester can submit many applications.
-   One assignment can receive many applications.
-   One selected tester has one testing session per assignment.
-   One testing session can have multiple submission versions.
-   One submission can contain multiple issue reports.
-   One user can receive many notifications.

------------------------------------------------------------------------

## 10. Security and Row Level Security

Security is a core requirement because the platform stores private
testing instructions, user profiles, and application evidence.

### 10.1 Row Level Security

Enable RLS on all application tables.

Policies must enforce:

-   Users can view and update their own profile.
-   Owners can manage their own assignments.
-   Testers can view public assignments.
-   Testers can manage their own applications.
-   Owners can view applications for their own assignments.
-   Only selected testers can access private testing instructions.
-   Owners can view submissions for their own assignments.
-   Testers can view their own submissions.
-   Only authorized users can access private screenshots.
-   Only administrators can perform administrative actions.

### 10.2 Role protection

The application role must not be freely editable by the user.

Role assignment should occur through a trusted registration process.

The user must not be able to change their own role to Admin or another
privileged role by editing a database request.

### 10.3 Secret management

-   The Supabase publishable key may be used in the frontend.
-   The Supabase service-role key must never be exposed to the browser.
-   Firebase Admin service-account credentials must remain server-side.
-   Firebase ID tokens must include the `authenticated` role claim required
    by Supabase RLS; only trusted server-side code may assign this claim.
-   Private application credentials must not be stored in public
    assignment fields.
-   Private file URLs must be protected.
-   Server-side authorization must be applied to sensitive actions.

### 10.4 File security

-   Store screenshots in private Supabase Storage buckets.
-   Validate file types and size.
-   Use authenticated access or short-lived signed URLs.
-   Prevent users from accessing evidence belonging to unrelated
    assignments.

------------------------------------------------------------------------

## 11. Non-functional requirements

### Performance

-   Main pages should load quickly.
-   Assignment listings should support pagination.
-   Dashboard queries should avoid unnecessary database requests.
-   File uploads should provide progress feedback.

### Usability

-   The application must be responsive on desktop, tablet, and mobile.
-   Forms must provide clear validation messages.
-   Empty states must guide users toward the next action.
-   Status changes must provide visible feedback.
-   Navigation must be role-specific.

### Reliability

-   Important status changes must persist in the database.
-   Duplicate applications must be prevented.
-   Incomplete submissions must not be lost.
-   Expired sessions must be handled gracefully.
-   Errors must not expose sensitive information.

### Accessibility

-   Forms must have appropriate labels.
-   Interactive elements must be keyboard accessible.
-   Color must not be the only status indicator.
-   Images must have appropriate alternative text.
-   Interface elements must maintain adequate contrast.

------------------------------------------------------------------------

## 12. Acceptance criteria

### Authentication and onboarding

-   [ ] Users can register and log in through Firebase Authentication.
-   [ ] Users can sign in with Google.
-   [ ] Email verification works.
-   [ ] Password recovery works.
-   [ ] Users are redirected to the correct dashboard.
-   [ ] Protected pages require authentication.
-   [ ] Role-specific onboarding is enforced.

### Assignment management

-   [ ] Owners can create and publish assignments.
-   [ ] Owners can edit and close their own assignments.
-   [ ] Testers can browse and filter assignments.
-   [ ] Closed assignments cannot receive applications.

### Applications and testing

-   [ ] Testers can apply for assignments.
-   [ ] Duplicate applications are prevented.
-   [ ] Owners can select and reject applicants.
-   [ ] Selected testers can access private testing instructions.
-   [ ] Testing sessions are created correctly.

### Submissions

-   [ ] Testers can complete checklists and submit feedback.
-   [ ] Testers can upload screenshots.
-   [ ] Owners can review submissions.
-   [ ] Owners can request revisions.
-   [ ] Testers can revise and resubmit feedback.
-   [ ] Accepted submissions become read-only.

### Security and deployment

-   [ ] RLS is enabled on all application tables.
-   [ ] Users cannot access unrelated private records.
-   [ ] Private files are protected.
-   [ ] Service-role credentials are not exposed.
-   [ ] The application is deployed and accessible through a public URL.

------------------------------------------------------------------------

## 13. Implementation phases

### Phase 1 --- Firebase authentication and Supabase setup

-   Create the Supabase project.
-   Configure Firebase Authentication and Supabase third-party auth.
-   Create the initial database tables.
-   Implement email/password and Google registration, login, and logout.
-   Implement email verification and password recovery.
-   Implement owner and tester onboarding.
-   Configure RLS and protected routes.

**Deliverable:** Users can register, complete onboarding, and access
their dashboards.

### Phase 2 --- Assignment management

-   Create assignment forms.
-   Implement assignment creation and editing.
-   Build the assignment directory.
-   Implement search and filtering.
-   Add assignment status management.

**Deliverable:** Owners can publish assignments and testers can discover
them.

### Phase 3 --- Applications and selection

-   Implement application forms.
-   Build owner applicant management.
-   Implement tester selection and rejection.
-   Create testing sessions.
-   Restrict access to selected testers.

**Deliverable:** Owners can recruit testers.

### Phase 4 --- Testing and feedback

-   Build the testing workspace.
-   Implement checklists.
-   Create submission forms.
-   Implement issue reports.
-   Configure screenshot storage.
-   Implement submission review and revision requests.

**Deliverable:** Testers can complete assignments and owners can review
feedback.

### Phase 5 --- Notifications and polish

-   Implement in-app notifications.
-   Complete dashboard summaries.
-   Build the admin interface.
-   Improve responsive layouts.
-   Test security and authorization.
-   Deploy the application.

**Deliverable:** A complete portfolio-ready application.

------------------------------------------------------------------------

## 14. Portfolio demonstration

Use two separate accounts to demonstrate the complete workflow.

### Sample assignment

**Title:** Test a SaaS Project Management Dashboard

**Objective:** Evaluate basic functionality and usability.

**Platform:** Web

**Tasks:**

1.  Register a new account.
2.  Log in to the dashboard.
3.  Create a project.
4.  Add a task.
5.  Edit the task.
6.  Log out and log in again.
7.  Verify that the project and task remain available.

### Demonstration sequence

1.  Log in as an owner and publish the assignment.
2.  Log in as a tester and discover the assignment.
3.  Apply for the assignment.
4.  Return to the owner account and select the tester.
5.  Log in as the tester and access the workspace.
6.  Complete the checklist and submit feedback.
7.  Log in as the owner and review the submission.
8.  Request a revision.
9.  Log in as the tester and update the submission.
10. Log in as the owner and accept the submission.
11. Show the completed status in both dashboards.

------------------------------------------------------------------------

## 15. Final product definition

The App Testing Marketplace is a role-based web platform connecting
application owners with testers through a complete manual testing
workflow.

The MVP will use:

-   Next.js for the frontend.
-   Firebase Authentication for email/password and Google sign-in.
-   Supabase PostgreSQL for application data.
-   Supabase Storage for screenshots and evidence.
-   Row Level Security for database access control.

The project is complete when owners can publish assignments, testers can
apply and complete them, and owners can review and accept the resulting
feedback.

The primary focus is a reliable, secure, and polished testing
workflow---not a large testing platform.

**The final MVP workflow is:**

Publish → Discover → Apply → Select → Test → Submit → Review → Complete.
