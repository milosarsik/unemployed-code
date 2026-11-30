# unemployed-code

Unemployed Code is a static course site for data structures and algorithms, LeetCode, and coding interviews. Progress is saved in the current browser.

## Preview locally

Run `python3 -m http.server 8000` from this directory and open `http://localhost:8000/`.

## Add or update a lesson

- Define the lesson in `assets/articles.js` and add its slug to a module in `assets/site.js`.
- Add its knowledge check in `assets/checks.js`.
- Set `videoId` to the 11-character ID of the matching YouTube upload. An empty ID displays a walkthrough placeholder.

## Deploy

Import the repository into Vercel with the Other preset and root directory `./`. It requires no build command, dependencies, or environment variables.
