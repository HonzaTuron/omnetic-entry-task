import {useTranslation} from 'react-i18next';
import {useDeleteTodo, useUpdateTodo} from '../api/todos';
import {useToast} from '../components/Toast';
import {getErrorMessage} from '../utils/errors';

/**
 * Complete/incomplete and delete, shared by the list and the detail page.
 * Both are optimistic; when the server refuses, the change is rolled back and
 * the reason is shown in a toast.
 */
export function useTodoActions() {
  const {t} = useTranslation();
  const toast = useToast();
  const update = useUpdateTodo();
  const remove = useDeleteTodo();

  const setCompleted = (key: string, completed: boolean) =>
    update.mutate(
      {key, changes: {completed}},
      {
        onError: (error) =>
          toast.showError(t('todos.updateError', {message: getErrorMessage(error, t)})),
      }
    );

  const deleteTodo = (key: string, options?: {onSuccess?: () => void}) =>
    remove.mutate(key, {
      onSuccess: options?.onSuccess,
      onError: (error) =>
        toast.showError(t('todos.deleteError', {message: getErrorMessage(error, t)})),
    });

  return {setCompleted, deleteTodo, isDeleting: remove.isPending};
}
