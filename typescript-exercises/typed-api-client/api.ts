export interface Post {
    userId: number;
    id: number;
    title: string;
    body: string;
}

export interface Comment {
    postId: number;
    id: number;
    name: string;
    email: string;
    body: string;
}

export interface Todo {
    userId: number;
    id: number;
    title: string;
    completed: boolean;
}

const baseUrl = 'https://jsonplaceholder.typicode.com';

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isPost(value: unknown): value is Post {
    return isRecord(value)
        && typeof value.userId === 'number'
        && typeof value.id === 'number'
        && typeof value.title === 'string'
        && typeof value.body === 'string';
}

function isComment(value: unknown): value is Comment {
    return isRecord(value)
        && typeof value.postId === 'number'
        && typeof value.id === 'number'
        && typeof value.name === 'string'
        && typeof value.email === 'string'
        && typeof value.body === 'string';
}

function isTodo(value: unknown): value is Todo {
    return isRecord(value)
        && typeof value.userId === 'number'
        && typeof value.id === 'number'
        && typeof value.title === 'string'
        && typeof value.completed === 'boolean';
}

function isCommentList(value: unknown): value is Comment[] {
    return Array.isArray(value) && value.every(isComment);
}

async function getJson<T>(path: string, isExpected: (value: unknown) => value is T): Promise<T> {
    const response = await fetch(baseUrl + path);

    if (!response.ok) {
        throw new Error(`GET ${path} failed (HTTP ${response.status}).`);
    }

    const data: unknown = await response.json();
    if (!isExpected(data)) {
        throw new Error(`Unexpected response from ${path}.`);
    }

    return data;
}

export function getPost(id: number): Promise<Post> {
    return getJson(`/posts/${id}`, isPost);
}

export function getComments(postId: number): Promise<Comment[]> {
    return getJson(`/posts/${postId}/comments`, isCommentList);
}

export function getTodo(id: number): Promise<Todo> {
    return getJson(`/todos/${id}`, isTodo);
}
