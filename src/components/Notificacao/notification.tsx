import React from 'react';
import { Store } from 'react-notifications-component';
import 'react-notifications-component/dist/theme.css';

/**
 * Exibe uma notificação padronizada.
 * @param notificationType Tipo de notificação (success, danger, info, etc)
 * @param notificationTitle Título da notificação
 * @param notificationMessage Mensagem exibida
 * @param notificationPosition Posição da notificação na tela
 * @param notificationContent (Opcional) Conteúdo JSX customizado
 */
export function addNotification(
  notificationType: 'success' | 'danger' | 'info' | 'default' | 'warning',
  notificationTitle: string,
  notificationMessage: string,
  notificationPosition:
    | 'top-left'
    | 'top-right'
    | 'top-center'
    | 'bottom-left'
    | 'bottom-right'
    | 'bottom-center' = 'top-center',
  notificationContent?: React.JSX.Element
): void {
  // Se o usuário passou um conteúdo customizado, usamos apenas ele
  if (notificationContent) {
    Store.addNotification({
      content: () => notificationContent,
      insert: 'top',
      container: notificationPosition,
      animationIn: ['animate__animated', 'animate__fadeIn'],
      animationOut: ['animate__animated', 'animate__fadeOut'],
      dismiss: { duration: 2, onScreen: true },
    });
    return;
  }

  // Caso contrário, usamos o layout padrão com título e mensagem
  Store.addNotification({
    title: notificationTitle,
    message: notificationMessage,
    type: notificationType,
    insert: 'top',
    container: notificationPosition,
    animationIn: ['animate__animated', 'animate__fadeIn'],
    animationOut: ['animate__animated', 'animate__fadeOut'],
    dismiss: { duration: 3000, onScreen: true },
  });
}
export default addNotification;