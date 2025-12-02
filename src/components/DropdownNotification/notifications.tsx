import React, { useEffect, useState } from 'react';
import { apiClient } from '@/services/api/apiClient';
import { addNotification } from '@/components/Notificacao/notification';
import { useRouter } from 'next/navigation'; // Importa o roteador para navegação

function DropdownNotification() {
	const [notificacoes, setNotificacoes] = useState<any[]>([]);
	const router = useRouter(); // Instância do roteador

	const Notificacoes = async () => {
		try {
			const resultado = await apiClient.get('/accounts/notification/');
			if (resultado.success && resultado.data?.length > 0) {
				setNotificacoes(resultado.data || []);
				addNotification('info', 'Nova(s) notificaçõe(s)!', `Você tem ${resultado.data.length} nova(s) notificaçõe(s)!`);
			}
		} catch (error) {
			addNotification('warning', 'Erro ao carregar notificaçõe(s):', String(error));
		}
	};

	useEffect(() => {
		Notificacoes();
	}, []);

	// Função para formatar a data
	const formatarData = (data: string | null) => {
		if (!data) return 'Data não disponível';
		const d = new Date(data);
		if (isNaN(d.getTime())) return 'Data inválida';
		const dia = String(d.getDate()).padStart(2, '0');
		const mes = String(d.getMonth() + 1).padStart(2, '0');
		const ano = d.getFullYear();
		const horas = String(d.getHours()).padStart(2, '0');
		const minutos = String(d.getMinutes()).padStart(2, '0');
		return `${dia}/${mes}/${ano} ${horas}:${minutos}`;
	};

	return (
		<div className="navbar-item dropdown">
			<a
				href="#/"
				data-bs-toggle="dropdown"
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
						width: '20px',
						height: '20px',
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
						padding: '2px 5px',
						fontSize: '0.7rem',
						fontWeight: 'bold',
						transform: 'translate(50%, -50%)',
					}}
				>
					{notificacoes.length}
				</span>
			</a>
			<div className="dropdown-menu media-list dropdown-menu-end" style={{ maxWidth: '300px', wordWrap: 'break-word', wordBreak: 'break-word', overflowWrap: 'break-word' }}>
				<div className="dropdown-header" style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>
					NOTIFICAÇÕES ({notificacoes.length})
				</div>
				{notificacoes.map((notificacao, index) => (
					<a
						key={index}
						onClick={() => {
							if (notificacao.item === 'os') {
								router.push('/os/RelOsItens'); // Redireciona para a página do RelOsItens
							}
						}}
						className="dropdown-item media"
						style={{
							textDecoration: 'none', // Remove a marca de link (sublinhado)
							cursor: 'pointer',
							padding: '8px 10px',
						}}
					>
						<div className="media-left" style={{ marginRight: '8px' }}>
							<i
								className={`fa ${notificacao.tipo === 'warning' ? 'fa-exclamation-circle' : 'fa-info-circle'} media-object bg-gray-500`}
								style={{ fontSize: '1rem' }}
							></i>
						</div>
						<div
							className="media-body"
							style={{
								fontSize: '0.85rem',
								wordWrap: 'break-word', // Permite quebra de linha
								wordBreak: 'break-word', // Força quebra de palavras longas
								overflowWrap: 'break-word', // Garante quebra em navegadores mais antigos
							}}
						>
							<h6
								className="media-heading"
								style={{
									fontWeight: 'bold',
									marginBottom: '4px',
									wordWrap: 'break-word',
									wordBreak: 'break-word',
									overflowWrap: 'break-word',
								}}
							>
								{notificacao.obj}
							</h6>
							<p
								style={{
									marginBottom: '4px',
									wordWrap: 'break-word',
									wordBreak: 'break-word',
									overflowWrap: 'break-word',
								}}
							>
								{notificacao.mensagem}
							</p>
							<div className="text-muted fs-10px" style={{ fontSize: '0.75rem' }}>
								{formatarData(notificacao.data_insert)}
							</div>
							<hr style={{ margin: '4px 0' }} />
						</div>
					</a>
				))}
				{notificacoes.length === 0 && (
					<div className="dropdown-item text-center text-muted" style={{ fontSize: '0.85rem' }}>
						Nenhuma notificação
					</div>
				)}
				<div className="dropdown-footer text-center" style={{ padding: '8px 0' }}>
					{/*<a href="//menupage" className="text-decoration-none">Veja Mais</a>*/}
				</div>
			</div>
		</div>
	);
}

export default DropdownNotification;
