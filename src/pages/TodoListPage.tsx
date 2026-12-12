import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useCurrentUser} from '../api/auth';
import {useTodos} from '../api/todos';
import type {Todo} from '../api/types';
import {Alert} from '../components/Alert';
import {ButtonLink} from '../components/Button';
import {Card} from '../components/Card';
import {EmptyState} from '../components/EmptyState';
import {LoadingState} from '../components/Spinner';
import {getErrorMessage} from '../utils/errors';
import {formatLongDate} from '../utils/format';
import {partitionTodos} from '../utils/todos';
import {TodoItem} from './TodoItem';
import {useTodoActions} from './todoActions';
import styles from './TodoListPage.module.css';

interface SectionProps {
  title: string;
  todos: Todo[];
  actions: ReturnType<typeof useTodoActions>;
}

function Section({title, todos, actions: {setCompleted, deleteTodo}}: SectionProps) {
  const headingId = `section-${title.toLowerCase().replace(/\W+/g, '-')}`;
  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.sectionTitle}>
        {title}
      </h2>
      <ul>
        {todos.map((todo) => (
          <TodoItem
            key={todo.key}
            todo={todo}
            onSetCompleted={(completed) => setCompleted(todo.key, completed)}
            onDelete={() => deleteTodo(todo.key)}
          />
        ))}
      </ul>
    </section>
  );
}

export function TodoListPage() {
  const {t} = useTranslation();
  const {data: user} = useCurrentUser();
  const todos = useTodos();
  // Owned by the page, not a section: completing the last open todo unmounts the
  // "To-do" section, and a mutation's callbacks do not run for unmounted components.
  const actions = useTodoActions();

  const errorAlert = todos.isError && (
    <Alert action={{label: t('common.retry'), onClick: () => void todos.refetch()}}>
      {t('todos.loadError')} {getErrorMessage(todos.error, t)}
    </Alert>
  );

  let content;
  if (todos.isPending) {
    content = <LoadingState />;
  } else if (!todos.data) {
    content = errorAlert;
  } else {
    // A failed background refresh keeps the last known list on screen.
    const {open, completed} = partitionTodos(todos.data);
    content = (
      <>
        {errorAlert}
        {open.length > 0 ? (
          <Section title={t('todos.sectionOpen')} todos={open} actions={actions} />
        ) : (
          <EmptyState title={t('todos.emptyTitle')} text={t('todos.emptyText')} />
        )}
        {completed.length > 0 && (
          <Section title={t('todos.sectionCompleted')} todos={completed} actions={actions} />
        )}
      </>
    );
  }

  return (
    <Card>
      <Helmet title={t('todos.pageTitle')} />
      <div className={styles.head}>
        <div>
          <h1 className={styles.greeting}>{t('todos.greeting', {name: user?.username})}</h1>
          <div className={styles.date}>{formatLongDate(new Date())}</div>
        </div>
        <ButtonLink to="/todos/new" iconAfter="add">
          {t('todos.add')}
        </ButtonLink>
      </div>
      {content}
    </Card>
  );
}
