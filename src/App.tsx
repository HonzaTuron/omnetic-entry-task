import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {Navigate, Route, Routes} from 'react-router';
import {AppLayout} from './layouts/AppLayout';
import {AuthLayout} from './layouts/AuthLayout';
import {LoginPage, RegisterPage} from './pages/AuthPage';
import {TodoDetailPage} from './pages/TodoDetailPage';
import {EditTodoPage, NewTodoPage} from './pages/TodoFormPage';
import {TodoListPage} from './pages/TodoListPage';
import {GuestOnly, RequireAuth} from './routes/guards';

function App() {
  const {i18n, t} = useTranslation();

  return (
    <>
      <Helmet
        titleTemplate={`%s - ${t('app.title')}`}
        defaultTitle={t('app.title')}
        htmlAttributes={{lang: i18n.language}}
      >
        <meta name="description" content={t('app.description')} />
      </Helmet>

      <Routes>
        <Route element={<GuestOnly />}>
          <Route element={<AuthLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>
        </Route>
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route index element={<TodoListPage />} />
            <Route path="todos/new" element={<NewTodoPage />} />
            <Route path="todos/:key" element={<TodoDetailPage />} />
            <Route path="todos/:key/edit" element={<EditTodoPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
