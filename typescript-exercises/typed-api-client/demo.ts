import { getComments, getPost, getTodo } from './api';

async function main(): Promise<void> {
    const [post, comments, todo] = await Promise.all([
        getPost(1),
        getComments(1),
        getTodo(1),
    ]);

    console.log('Post:', post.title);
    console.log('Comments on the post:', comments.length);
    console.log('Todo:', todo.title, '| Completed:', todo.completed);
}

void main();
