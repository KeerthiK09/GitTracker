## Project title: *[GitTracker: A Web-based Tool to Track and Assess Student Group Repositories]*

### Project description: 
*[
GitTracker is a web application designed for the university module convenors to monitor, track and assess individual student contributions in group software projects using Git version control. 
In Undergraduate Computer Science group projects, students work in small groups via Github/Gitlab. Each team member is expected to contribute equally through regular, high-quality commits that demonstrate meaningful engagement with the project codebase.
However, convenors face significant challenges when marking such as manual reviewing individual contribution causing time-consuming and error-prone, commits appear across multiple branches causing duplications, students use inconsistent usernames making attribution difficult. There is currently no tool specifically designed for academic assessments of Git repositories.
GitTracker automates this process by fetching all commits from every branch, deduplicating them by SHA hash, resolving author identities through mapping, automatically flagging low-quality commits (generic messages, trivial changes, whitespace-only edits). The tool provides a searchable dashboard showing each student's complete commit history with quality assessments and direct links to view commits on Github.
]*

### List of requirements (objectives): 

Essential (Must Have):
- Fetch commits from all branches of Github repositories via API
- deduplicate commits across branches using SHA- based identification
- Display per-student commit counts with a warning thresholds
- Resolve multiple Git usernames/ emails to individual students through mapping
- Provide searchable, filterable commit history per student with direct Github links
- Automatically detect and flag low-quality commits (generic messages, minimal changes)
- Show repository status dashboard with visual warnings (last update time, student activity)

Desirable (Should Have):
- Advanced search with multi-criteria filtering (date, range, branch, quality flag, keywords)
- Visual analytics charts showing commit activity trends over time
- Export student contribution reports as CSV/ PDF
- Configurable quality detection rules per module

Optional (Could Have):
- Automated bulk repository creation for all groups via Github API
- Support for both Github and Gitlab platforms
- Email notifications when repositories go overdue
- Integration with University Learning Management Systems
