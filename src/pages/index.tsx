import { TodoApp } from '../components/todo-app';

export default async function HomePage() {
  return (
    <div className="w-full max-w-xl">
      <title>TODO</title>
      <h1 className="text-4xl font-bold tracking-tight">TODO</h1>
      <TodoApp />
    </div>
  );
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
