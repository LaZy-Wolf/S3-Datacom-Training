# TypeScript exercises

Run these commands from the `typescript-exercises` folder with Node.js 22 or newer.

```sh
npm ci
npm run build
```

## 1. Port the JavaScript todo app

Open [todo-list/index.html](todo-list/index.html) in Chrome after building. Add a task, check it off, reload the page, then delete it. The app saves changes in browser storage.

[script.ts](todo-list/script.ts) keeps the original JavaScript app's features. It defines a `Task` interface, checks the types of form elements, and validates saved tasks before using them. The compiler runs with `strict: true`.

## 2. Typed API client

```sh
npm run demo:api
```

[api.ts](typed-api-client/api.ts) uses [JSONPlaceholder](https://jsonplaceholder.typicode.com/) and checks incoming JSON against the expected fields.

| Function | Endpoint | Return type |
| --- | --- | --- |
| `getPost(1)` | `GET /posts/1` | `Promise<Post>` |
| `getComments(1)` | `GET /posts/1/comments` | `Promise<Comment[]>` |
| `getTodo(1)` | `GET /todos/1` | `Promise<Todo>` |
