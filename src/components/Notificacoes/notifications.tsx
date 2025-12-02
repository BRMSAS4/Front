import React, { useEffect, useState } from 'react';
import { apiClient } from '@/services/api/apiClient';
import { addNotification } from '@/components/Notificacao/notification';

function DropdownNotification() {
	const [notificacoes, setNotificacoes] = useState<any[]>([]);

	const Notificacoes = async () => {
		try {
			const resultado = await apiClient.get('/accounts/notification/');
			if (resultado.success && resultado.data?.length > 0) {
				setNotificacoes(resultado.data || []);
				addNotification('info', 'Novas notificações', `Você tem ${resultado.data.length} novas notificações!`);
			}
		} catch (error) {
			addNotification('warning', 'Erro ao carregar notificações:', String(error));
		}
	};

	useEffect(() => {
		Notificacoes();
	}, []);

	return (
		<div className="navbar-item dropdown">
			<a
				href="#/"
				data-bs-toggle="dropdown"
				//className="navbar-link dropdown-toggle icon"
				style={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					position: 'relative',
				}}
			>
				<img
					src="/bell.svg"
					alt="Notificações"
					style={{
						width: '24px',
						height: '24px',
						objectFit: 'contain',
						display: 'block',
					}}
				/>
				<span
					className="badge"
					style={{
						position: 'absolute',
						top: '0',
						right: '0',
						background: 'red',
						color: 'white',
						borderRadius: '50%',
						padding: '2px 6px',
						fontSize: '0.8rem',
						fontWeight: 'bold',
						transform: 'translate(50%, -50%)',
					}}
				>
					{notificacoes.length}
				</span>
			</a>
			<div className="dropdown-menu media-list dropdown-menu-end">
				<div className="dropdown-header">NOTIFICATIONS ({notificacoes.length})</div>
				{notificacoes.map((notificacao, index) => (
					<a href="#/" className="dropdown-item media" key={index}>
						<div className="media-left">
							<i className={`fa ${notificacao.icon || 'fa-info-circle'} media-object bg-gray-500`}></i>
						</div>
						<div className="media-body">
							<h6 className="media-heading">{notificacao.title}</h6>
							<p>{notificacao.message}</p>
							<div className="text-muted fs-10px">{notificacao.time}</div>
						</div>
					</a>
				))}
				{notificacoes.length === 0 && (
					<div className="dropdown-item text-center text-muted">Nenhuma notificação</div>
				)}
				<div className="dropdown-footer text-center">
					<a href="#/" className="text-decoration-none">Veja Mais</a>
				</div>
			</div>
		</div>
	);
}

export default DropdownNotification;
