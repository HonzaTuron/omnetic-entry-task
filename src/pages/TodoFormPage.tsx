import {type FormEvent, useState} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useNavigate, useParams} from 'react-router';
import {isApiError} from '../api/client';
import {useCreateTodo, useTodo, useUpdateTodo} from '../api/todos';
import type {Todo} from '../api/types';
import {Alert} from '../components/Alert';
import {Button, ButtonLink, IconButtonLink} from '../components/Button';
import {Card} from '../components/Card';
import {LoadingState} from '../components/Spinner';
import {TextField} from '../components/TextField';
import {getErrorMessage} from '../utils/errors';
import {type FieldErrors, hasErrors, LIMITS, validateTodo} from '../utils/validation';
import styles from './TodoPage.module.css';

interface TodoFormProps {
  /** The todo being edited; omitted when creating. */
  todo?: Todo;
}

function TodoForm({todo}: TodoFormProps) {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const create = useCreateTodo();
  const update = useUpdateTodo();
  const mutation = todo ? update : create;
  const backTo = todo ? `/todos/${todo.key}` : '/';

  const [values, setValues] = useState({
    title: todo?.title ?? '',
    description: todo?.description ?? '',
  });
  const [errors, setErrors] = useState<FieldErrors<'title' | 'description'>>({});
  const [submitted, setSubmitted] = useState(false);

  const change = (field: 'title' | 'description', value: string) => {
    const next = {...values, [field]: value};
    setValues(next);
    if (submitted) setErrors(validateTodo(next));
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    const found = validateTodo(values);
    setErrors(found);
    if (hasErrors(found)) return;

    const input = {title: values.title.trim(), description: values.description.trim() || null};
    const goBack = () => navigate(backTo, {replace: true});
    if (todo) update.mutate({key: todo.key, changes: input}, {onSuccess: goBack});
    else create.mutate(input, {onSuccess: goBack});
  };

  const heading = todo ? todo.title : t('todoForm.newTitle');

  return (
    <Card>
      <Helmet title={heading} />
      <div className={styles.head}>
        <IconButtonLink to={backTo} icon="backwards" label={t('common.back')} />
        <h1 className={styles.title}>{heading}</h1>
        {todo && <span className={styles.key}>{todo.key}</span>}
      </div>

      {mutation.isError && (
        <Alert className={styles.alert}>{getErrorMessage(mutation.error, t)}</Alert>
      )}

      <form onSubmit={onSubmit} noValidate>
        <TextField
          label={t('todoForm.name')}
          required
          autoFocus={!todo}
          maxLength={LIMITS.title.max}
          value={values.title}
          onChange={(event) => change('title', event.target.value)}
          error={errors.title}
        />
        <TextField
          multiline
          label={t('todoForm.description')}
          maxLength={LIMITS.description.max}
          value={values.description}
          onChange={(event) => change('description', event.target.value)}
          error={errors.description}
        />
        <div className={styles.formActions}>
          <ButtonLink to={backTo} variant="ghost" responsive>
            {todo ? t('todoForm.discard') : t('todoForm.cancel')}
          </ButtonLink>
          <Button type="submit" iconAfter="forward" responsive loading={mutation.isPending}>
            {todo ? t('todoForm.save') : t('todoForm.create')}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function NewTodoPage() {
  return <TodoForm />;
}

export function EditTodoPage() {
  const {t} = useTranslation();
  const {key = ''} = useParams();
  const todo = useTodo(key);

  if (todo.isPending) {
    return (
      <Card>
        <LoadingState />
      </Card>
    );
  }
  if (todo.isError) {
    return (
      <Card>
        <div className={styles.head}>
          <IconButtonLink to="/" icon="backwards" label={t('todos.backToList')} />
        </div>
        <Alert>
          {isApiError(todo.error, 404) ? t('todos.notFound') : getErrorMessage(todo.error, t)}
        </Alert>
      </Card>
    );
  }
  // Coming from the list, the cached todo is shown at once (it is complete: the
  // list returns full todos), so the form can start from it.
  return <TodoForm todo={todo.data} />;
}
