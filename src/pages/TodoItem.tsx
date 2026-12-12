import {useTranslation} from 'react-i18next';
import {Link, useNavigate} from 'react-router';
import type {Todo} from '../api/types';
import {Checkbox} from '../components/Checkbox';
import {Icon} from '../components/Icon';
import {Menu} from '../components/Menu';
import iconButtonStyles from '../components/Button.module.css';
import styles from './TodoItem.module.css';

interface TodoItemProps {
  todo: Todo;
  onSetCompleted: (completed: boolean) => void;
  onDelete: () => void;
}

export function TodoItem({todo, onSetCompleted, onDelete}: TodoItemProps) {
  const {t} = useTranslation();
  const navigate = useNavigate();

  return (
    <li className={[styles.item, todo.completed && styles.completed].filter(Boolean).join(' ')}>
      <Checkbox
        className={styles.checkbox}
        checked={todo.completed}
        onChange={onSetCompleted}
        aria-label={t('todos.toggle', {title: todo.title})}
      />
      <div className={styles.body}>
        <div className={styles.title}>
          <Link to={`/todos/${todo.key}`} className={styles.link}>
            {todo.title}
          </Link>
          <span className={styles.key}>{todo.key}</span>
        </div>
        {todo.description && <p className={styles.description}>{todo.description}</p>}
      </div>
      <Menu
        className={styles.menu}
        items={[
          {
            label: todo.completed ? t('todos.markIncomplete') : t('todos.complete'),
            icon: 'check',
            onSelect: () => onSetCompleted(!todo.completed),
          },
          {
            label: t('todos.edit'),
            icon: 'edit',
            onSelect: () => navigate(`/todos/${todo.key}/edit`),
          },
          {label: t('todos.delete'), icon: 'delete', danger: true, onSelect: onDelete},
        ]}
        trigger={(props) => (
          <button
            type="button"
            className={iconButtonStyles.iconButton}
            aria-label={t('todos.actions', {title: todo.title})}
            {...props}
          >
            <Icon name="more" />
          </button>
        )}
      />
    </li>
  );
}
