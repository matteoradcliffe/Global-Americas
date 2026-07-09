# GDSCxGlobal Americas
___
Data storage web application for the Global Americas research lab.

## Run the project
- Navigate to `Global-Americas/frontend`
- On the main branch, run `git pull` to get the latest changes.
- Run `npm install` to get the most recent packages, if any have been added.
- Run `npm run dev`, and if successful you should be prompted to navigate to `http://localhost:5173` to view the project.

### Migration stack local setup
The project is currently being migrated from direct Firebase usage to:
- Cloud SQL for PostgreSQL
- Google Cloud Storage
- Cloud Run backend API

For the current local migration workflow, use:
- [local-migration-dev-setup.md](docs/local-migration-dev-setup.md)
- [first-run-checklist.md](docs/first-run-checklist.md)
- [firebase-admin-credentials.md](docs/firebase-admin-credentials.md)

Backend migration scripts now include:
- `npm run db:check`
- `npm run db:init`
- `npm run db:seed`
- `npm run migrate:firebase`
- `npm run migrate:storage`

### Installing IntelliJ (Recommended)
IntelliJ makes great IDEs with seamless integration Black, Prettier, and other dependencies we use in the project.
To make the rest of your setup easier, we strongly recommend downloading one of their IDEs. I personally use Webstorm for any Web-based development. Best part is, you can take
advantage of your student status to get the $100-something subscription for free.

1. Download Webstorm [here](https://www.jetbrains.com/webstorm/)
2. Sign in to your IntelliJ subscription. If you don't already have an IntelliJ subscription, you can sign up for the [GitHub Student Developer Pack](https://education.github.com/pack) for free with your student info. Use a screenshot of your Banner student page when it asks for proof
   of student status.

### Testing your new pages and components
___
If you are building a component that isn't strictly associated with a page, we want to include it in the default webpage!
For now, go to the file `frontend/src/App.tsx`. At the top, import your component. This will look something like:
```
import ConfirmationPopup from "./components/ConfirmationPopup/ConfirmationPopup.tsx";
```
Then, include your component somewhere in the HTML that is in the return statment.
Using the `ConfirmationPopup` example, this could look something like:
```
return (
    <>
      <div>
          <ConfirmationPopup/>
        <a href="https://vitejs.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
     ...
```

___
If you _are_ building a page, the simplest way to test will be to go to `frontend/src/main.tsx`.
At the top, import your page. This will look something like:
```
import ConfirmationPage from "./pages/ConfirmationPage/ConfirmationPage.tsx";
```
Then, in the `render` function, replace `<App/>` with your page. This will look something like:
```
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ConfirmationPage/>
  </React.StrictMode>,
);
```
Now, refresh `http://localhost:5173`, and you should see your page displayed!

**Note**: These rules will change as we build out our website, but these work just fine for starters!

## Git Rules
___

Here's a quick primer on how to use Git with our project. All of these commands can be run in the command line (e.g., Terminal on a Mac).

### Branching

When you take on a ticket, OPEN A NEW BRANCH. This is making a copy of the main code that you can mess with all you want without affecting others' work. Do all your coding in your own branches, not main. The basic command is this:

```git checkout -b [branch-name]```

Name your branch `[ticket number]-[short description]`. So, if you have ticket 81 that is about updating rush emails, you would use this command: `git checkout -b 81-update-emails`


To switch between branches, use this command:

```git switch [branch]```

If you were switching to main, for example, you would run `git switch main`.


### Adding and Committing

**_Make sure you are not on the main branch when committing changes_**

There's a three-step process to saving your changes with git. The first two steps are adding and committing, the third is pushing, which we'll get to in a moment. Adding and committing is like hitting save on a Word doc.

When you add files to git, you're giving git all the changes you made in all the files you worked in. From the `frontend` directory, run

```git status```

This shows you all the files that have changes on your branch. If you would like to include ALL the files listed, run

```git add .```

IF you would like to commit only certain files, you will run

```git add path/to/file.tsx```

For example, if I'm in the `frontend` directory and want to commit changes to one of my componenets, I would use:

```git add src/components/MyComponent/MyComponent.tsx```

Committing essentially makes a checkpoint out of the code you just added to git. If you go into a Google Doc and hit "See previous versions", that log is super similar to a commit log. Run

```git commit -m "[short descriptive message]"```

So, if you just added some changes that created a back button on a webpage, your commit might look like `git commit -m "Create back button"`.



### Pushing and Pulling

Git keeps track of two versions of the repository: local and remote. When you write code, add it and commit it, that all happens locally on your system. The remote repository is the code you see on this site. We synchronize the local and remote repositories by pulling and pushing to them.

You pull from the remote repository to get the most recent updates into your local repository. Each time you switch to the main branch, you should run a git pull to make sure you're up to date.

```git pull```

After adding and committing changes, you push them to the remote repository to track your changes in both places. You should push each time you commit.

```git push```

The first time you run this command on a new branch, it will show you a message that your branch has no upstream branch, meaning it has no version of itself in the remote repository. It'll offer you a command to set one up. Run it.

### Pull requests

When you're done with a ticket, open up a pull request for it. When you push new changes, git will prompt you to do this, or you can open one manually by visiting your branch in github. It will open up a template for you that tells you what to write. You can look at previous closed pull requests for examples.

When you open a PR, another member of the team will review it for code quality and check it for bugs. When it gets approved, you "merge" the PR into the main branch, adding the code you wrote to the repository. DO NOT merge to main without approval on your PR.

#### Reviewing Pull Requests
___
To review a pull request, you need to switch to the branch that has the code changes on it.
- `git branch`: Check what branch you are currently on
- `git status`: If you aren't on the main branch, you may have changes that you _should commit_ before switching branches.
- `git fetch`: This gets you the most recent reference to all branches on the remote repository.
- `git switch [target-branch]`: This switches you onto the branch you should be reviewing.

Now, look over the changes! Confirm that the correct files are there, and that the changes do what the author says they should do.

**Important**: As Reviewer, you DO NOT merge the changes. Your job is to test the changes, and either approve or request further changes.
### Status

git status is a useful command to see what branch you're on, what changes have or haven't been added, if there are any remote changes that need pulling, etc.

```git status```

## Development Rules
___

### Creating a new component
We created a custom npm command to simplify creating a new React page/component.

Inside the frontend directory you can run `npm run generate-component <ComponentName> <directory/to-create-component/in>`

For example, to create a new page called "Auth" in the `src/pages` directory you can use this command:
`npm run generate-component Auth /pages`.

In React, source files typically go in the src directory, so you only need to specify the sub-folder(s) inside `src` you want the new component to be under.
If you do not specify a directory the new component will be placed in the `src` folder.

The command generates a new folder with two files - a typescript component file (`.tsx`) and a stylesheet file (`.scss`).
Both files contain a little bit of boilerplate code that will make it easier to start writing the new component.

### Use MUI!!
[Material UI](https://mui.com/material-ui/getting-started/) is a huge library with things like buttons, text input boxes,
and nav bars you can use, as well as icons for most things, like go back or user profile. Pretty much any time you need
a small component for your webpage, you can find it in MUI. Use it, both to make your life easier, and to keep the style
of the app consistent and clean across pages.

### Learning Links
___
**Learn React**: [https://react.dev/learn](https://react.dev/learn), [https://react.dev/learn/tutorial-tic-tac-toe](https://react.dev/learn/tutorial-tic-tac-toe), [Net Ninja](https://www.youtube.com/playlist?list=PL4cUxeGkcC9gZD-Tvwfod2gaISzfRiP9d) is a bit outdated (3 years old or so), but covers the essentials very well.

**Learn Material UI**: [https://mui.com/material-ui/getting-started/](https://mui.com/material-ui/getting-started/)

**Learn CSS**: [https://web.dev/learn/css/](https://web.dev/learn/css/)
