import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useNavigate, useParams} from 'react-router';
import {isApiError} from '../api/client';
import {useTodo} from '../api/todos';
import {Alert} from '../components/Alert';
import {Button, ButtonLink, IconButtonLink} from '../components/Button';
import {Card} from '../components/Card';
import {Checkbox} from '../components/Checkbox';
import {LoadingState} from '../components/Spinner';
import {getErrorMessage} from '../utils/errors';
import {useTodoActions} from './todoActions';
import styles from './TodoPage.module.css';

export function TodoDetailPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const {key = ''} = useParams();
  const todo = useTodo(key);
  const {setCompleted, deleteTodo, isDeleting} = useTodoActions();

  const back = <IconButtonLink to="/" icon="backwards" label={t('todos.backToList')} />;

  if (todo.isPending) {
    return (
      <Card>
        <LoadingState />
      </Card>
    );
  }

  const notFound = isApiError(todo.error, 404);
  // A failed background refresh keeps showing the todo, unless it was deleted.
  if (!todo.data || notFound) {
    return (
      <Card>
        <div className={styles.head}>{back}</div>
        <Alert
          action={
            notFound ? undefined : {label: t('common.retry'), onClick: () => void todo.refetch()}
          }
        >
          {notFound ? t('todos.notFound') : getErrorMessage(todo.error, t)}
        </Alert>
      </Card>
    );
  }

  const {title, description, completed} = todo.data;
  const refreshError = todo.isError && (
    <Alert
      className={styles.alert}
      action={{label: t('common.retry'), onClick: () => void todo.refetch()}}
    >
      {getErrorMessage(todo.error, t)}
    </Alert>
  );

  return (
    <Card>
      <Helmet title={title} />
      <div className={styles.head}>
        {back}
        <h1 className={styles.title}>{title}</h1>
        <span className={styles.key}>{key}</span>
      </div>
      {refreshError}

      <p className={[styles.description, !description && styles.muted].filter(Boolean).join(' ')}>
        {description || t('todos.noDescription')}
      </p>

      <div className={styles.actions}>
        <ButtonLink to={`/todos/${key}/edit`} iconAfter="forward">
          {t('todos.edit')}
        </ButtonLink>
        <Checkbox checked={completed} onChange={(value) => setCompleted(key, value)}>
          {completed ? t('todos.markIncomplete') : t('todos.markCompleted')}
        </Checkbox>
        <Button
          variant="danger"
          loading={isDeleting}
          onClick={() => deleteTodo(key, {onSuccess: () => navigate('/', {replace: true})})}
        >
          {t('todos.delete')}
        </Button>
      </div>
    </Card>
  );
}
