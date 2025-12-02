import React, { useEffect, useState } from "react";
import { useUserContext } from "@/contexts/UserContext";
import { apiClient } from "@/services/api/apiClient";
import { addNotification } from '@/components/Notificacao/notification';

import InputForm from "@/components/Form/InputForm";
import FormCad from "@/components/Form/FormCad";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import SelectModal from "@/components/GetApi/ModalGet";


interface Empresa {
	id: number;
	codigo: string;
	nome_fantasia: string;
}

interface Filial {
	id: number;
	codigo: string;
	nome_fantasia: string;
	empresa: number;
}

export default function CadastroEndereco() {
	const [form, setForm] = useState({
		codigo: "",
		capacidade_max: "",
		capacidade_min: "",
		empresa: "", // Adicionado
		filial: "", // Adicionado
		armazem: "",
		tipo: "",
		bloqueio: "",
		rua: "",
		bloco: "",
		nivel: "",
	});

	const { empresaSelecionada, filialSelecionada } = useUserContext();
	const [showModalEmpresa, setShowModalEmpresa] = useState(false);
	const [showModalFilial, setShowModalFilial] = useState(false);
	const [showModalArmazem, setShowModalArmazem] = useState(false);
	const [showModalTipo, setShowModalTipo] = useState(false);
	const [showModalBloqueio, setShowModalBloqueio] = useState(false);
	const [showModalRua, setShowModalRua] = useState(false);
	const [showModalBloco, setShowModalBloco] = useState(false);
	const [showModalNivel, setShowModalNivel] = useState(false);

	//const [blocoDigitado, setBlocoDigitado] = useState(""); // Estado para armazenar o valor do bloco digitado
	const [blocoErro, setBlocoErro] = useState(false); // Estado para controlar o erro do campo "bloco"
	const [ruaErro, setRuaErro] = useState(false); // Estado para controlar o erro do campo "rua"
	const [nivelErro, setNivelErro] = useState(false); // Estado para controlar o erro do campo "nível"

	// Gatilha empresa e filial do contexto ao montar ou mudar
	React.useEffect(() => {
		setForm((f) => ({
			...f,
			empresa: empresaSelecionada,
			filial: filialSelecionada,
		}));
	}, [empresaSelecionada, filialSelecionada]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	const verificarOuCadastrarRua = async () => {
		//("Iniciando verificação da rua:", form.rua); // Log para depuração
		if (!form.rua) {
			//("Rua vazia, nenhuma ação será realizada.");
			setRuaErro(false); // Reseta o erro caso o campo esteja vazio
			return;
		}

		const token = localStorage.getItem("accessToken");
		if (!token) {
			addNotification('danger', 'Erro', '❌ Usuário não autenticado. Faça login novamente.');
			return;
		}

		try {
			// Verifica se a rua existe
			const response = await fetch(
				`http://209.97.151.222:8003/api/v1/endereco-rua/${form.rua}/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`,
				{
					method: "GET",
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
			);

			if (response.ok) {
				//("Rua já existe:", form.rua); // Log para depuração
				setRuaErro(false); // Remove o erro se a rua for encontrada
			} else {
				//("Rua não encontrada:", form.rua); // Log para depuração
				setRuaErro(true); // Define o erro se a rua não for encontrada

				let confirmacao = false;
				if (form.rua.length === 3) {
					// Realiza o cadastro da rua
					const cadastroResponse = await apiClient.post(
						"/endereco-rua/",
						{
							empresa: form.empresa,
							filial: form.filial,
							codigo: form.rua,
							armazem: form.armazem,
							ativo: true,
						}
					);

					if (cadastroResponse.success) {
						addNotification('success', 'Sucesso', '✅ Rua cadastrada automaticamente!');
						setRuaErro(false); // Remove o erro após o cadastro
					} else {
						setForm((prev) => ({ ...prev, rua: "" })); // Limpa o campo "rua" para permitir nova digitação
					}
				}
			}
		} catch (error) {
			console.error("Erro ao verificar ou cadastrar a rua:", error);
			addNotification('danger', 'Erro', '❌ Erro ao verificar ou cadastrar a rua. Verifique o console para mais detalhes.');
			setRuaErro(true); // Define o erro em caso de falha na verificação
		}
	};

		const verificarOuCadastrarBloco = async () => {
		if (!form.bloco) {
			setBlocoErro(false); // Reseta o erro caso o campo esteja vazio
			return;
		}

		const token = localStorage.getItem("accessToken");
		if (!token) {
			addNotification('danger', 'Erro', '❌ Usuário não autenticado. Faça login novamente.');
			return;
		}

		try {
			// Verifica se o bloco existe
			const response = await fetch(
				`http://209.97.151.222:8003/api/v1/endereco-bloco/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&codigo=${form.bloco}`,
				{
					method: "GET",
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
			);

			if (response.ok) {
				//("Bloco já existe:", form.bloco); // Log para depuração
				setBlocoErro(false); // Remove o erro se o bloco for encontrado
			} else {
				setBlocoErro(true); // Define o erro se o bloco não for encontrado

				if (form.bloco.length === 3) {
					// Realiza o cadastro do bloco
					const cadastroResponse = await apiClient.post(
						"/endereco-bloco/",
						{
							empresa: form.empresa,
							filial: form.filial,
							armazem: form.armazem,					
							rua: form.rua, // Adicionado o campo 'rua' no corpo da requisição
							codigo: form.bloco,
						}
					);

					if (cadastroResponse.success) {
						setBlocoErro(false); // Remove o erro após o cadastro
					} else {
						setForm((prev) => ({ ...prev, bloco: "" })); // Limpa o campo "bloco" para permitir nova digitação
					}
				}
			}
		} catch (error) {
			console.error("Erro ao verificar ou cadastrar o Bloco:", error);
			addNotification('danger', 'Erro', '❌ Erro ao verificar ou cadastrar o bloco. Verifique o console para mais detalhes.');
			setBlocoErro(true); // Define o erro em caso de falha na verificação
		}
	};

	const verificarOuCadastrarNivel = async () => {
		if (!form.nivel) {
			setNivelErro(false); // Reseta o erro caso o campo esteja vazio
			return;
		}

		const token = localStorage.getItem("accessToken");
		if (!token) {
			alert("❌ Usuário não autenticado. Faça login novamente.");
			return;
		}

		try {
			// Verifica se o nível existe
			const response = await fetch(
				`http://209.97.151.222:8003/api/v1/endereco-nivel/${form.nivel}/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&rua=${form.rua}&bloco=${form.bloco}`,
				{
					method: "GET",
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
			);

			if (response.ok) {
				//("Nível já existe:", form.nivel); // Log para depuração
				setNivelErro(false); // Remove o erro se o nível for encontrado
			} else {
				setNivelErro(true); // Define o erro se o nível não for encontrado


				if (form.rua.length === 3) {
					// Realiza o cadastro da Nível
					const cadastroResponse = await apiClient.post(
						"/endereco-nivel/",
						{						
							empresa: form.empresa,
							filial: form.filial,
							armazem: form.armazem,
							rua: form.rua,
							bloco: form.bloco,
							codigo: form.nivel,
							}
					);

					if (cadastroResponse.success) {
						//alert("✅ Rua cadastrada automaticamente!");
						setNivelErro(false); // Remove o erro após o cadastro
					} else {
						setForm((prev) => ({ ...prev, nivel: "" })); // Limpa o campo "nivel" para permitir nova digitação

					}
				}
			}
		} catch (error) {
			addNotification('danger', 'Erro ao verificar ou cadastrar o nível', String(error));
			addNotification('danger', 'Erro', '❌ Erro ao verificar ou cadastrar o nível. Verifique o console para mais detalhes.');
			setNivelErro(true); // Define o erro em caso de falha na verificação
		}
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		// Validação obrigatória para todos os campos
		if (
			!form.codigo ||
			!form.capacidade_max ||
			!form.capacidade_min ||
			!form.empresa ||
			!form.filial ||
			!form.armazem ||
			!form.tipo ||
			!form.bloqueio ||
			!form.rua ||
			!form.bloco ||
			!form.nivel
		) {
			addNotification('warning', 'Campos obrigatórios', 'Todos os campos são obrigatórios!');
			return;
		}

		try {
			const token = localStorage.getItem("accessToken");

			if (!token) {
				addNotification('danger', 'Erro de autenticação', 'Usuário não autenticado. Faça login novamente.');
				return;
			}

			const response = await apiClient.post("/endereco/", form);

			if (response.success) {
				addNotification('success', 'Sucesso', 'Endereço cadastrado com sucesso!');
				const formimpressao = {
					empresa: empresaSelecionada,
					filial: filialSelecionada,
					armazem: form.armazem,
					endereco: form.tipo + form.rua + form.bloco + form.nivel + form.codigo,
				};

				try {
					const impressao = await apiClient.post(
						"/setup-printer/printing/endereco/",
						formimpressao
					);

					if (!impressao.success) {
						addNotification('danger', 'Erro na impressão', 'Erro na impressão da Etiqueta. Tente novamente.');
					}
				} catch (error) {
					console.error("Erro ao tentar imprimir a Etiqueta:", error);
					addNotification('danger', 'Erro na impressão', 'Erro na impressão da Etiqueta. Verifique o console para mais detalhes.');
				}

				setForm({
					empresa: empresaSelecionada,
					filial: filialSelecionada,
					codigo: "",
					capacidade_max: "",
					capacidade_min: "",
					armazem: "",
					tipo: "",
					bloqueio: "",
					rua: "",
					bloco: "",
					nivel: "",
				});
			} else {
				const errorData = response.data || {};
				addNotification('danger', 'Erro', `Erro ao cadastrar endereço: ${errorData.message || "Verifique os dados."}`);
			}
		} catch (error) {
			console.error("Erro ao enviar os dados:", error);
			addNotification('danger', 'Erro', 'Erro ao enviar os dados. Verifique o console para mais detalhes.');
		}
	};

	useEffect(() => {
		if (form.bloco && form.bloco.length === 3) {
			//("Valor do bloco alterado, chamando verificarOuCadastrarBloco."); // Log para depuração
			verificarOuCadastrarBloco();
		}
	}, [form.bloco]); // Monitora mudanças no valor do campo "bloco"

	useEffect(() => {
		if (form.rua && form.rua.length === 3) {
			//("Valor da rua alterado, chamando verificarOuCadastrarRua."); // Log para depuração
			verificarOuCadastrarRua();
		}
	}, [form.rua]); // Monitora mudanças no valor do campo "rua"

	useEffect(() => {
		if (form.nivel && form.nivel.length === 3) {
			//("Valor do nível alterado, chamando verificarOuCadastrarNivel."); // Log para depuração
			verificarOuCadastrarNivel();
		}
	}, [form.nivel]); // Monitora mudanças no valor do campo "nivel"

	return (
		<FormCad
			onSubmit={handleSubmit}
			titulo="Cadastro de Endereço"
			caminho="Estoque > endereço"
			fields={[]}
		>
			{/* Campos do formulário */}
			<div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
				<InputForm
					label={<span style={{ fontWeight: 'bold' }}>Empresa *</span>}
					name="empresa"
					value={form.empresa}
					onChange={handleChange}
					onSearch={() => setShowModalEmpresa(true)}
					maxLength={2}
					placeholder="Digite a empresa"
					flex={1}
					style={{ minWidth: "200px" }}
					estiloColunas={{}} // Adicionei um estilo vazio como exemplo
				/>
				<InputForm
					label={<span style={{ fontWeight: 'bold' }}>Filial *</span>}
					name="filial"
					value={form.filial}
					onChange={handleChange}
					onSearch={() => {
						if (!form.empresa) {
							alert("Selecione primeiro uma empresa!");
							return;
						}
						setShowModalFilial(true);
					} }
					maxLength={4} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}				/>
				<InputForm
					label={<span style={{ fontWeight: 'bold' }}>Capacidade Máxima *</span>}
					name="capacidade_max"
					value={form.capacidade_max}
					onChange={handleChange}
					maxLength={16} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}				/>
				<InputForm
					label={<span style={{ fontWeight: 'bold' }}>Capacidade Mínima *</span>}
					name="capacidade_min"
					value={form.capacidade_min}
					onChange={handleChange}
					maxLength={16} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}				/>
				<InputForm
					label={<span style={{ fontWeight: 'bold' }}>Armazém *</span>}
					name="armazem"
					value={form.armazem}
					onChange={handleChange}
					maxLength={16}
					onSearch={() => setShowModalArmazem(true)} // Abre o modal para consulta
					placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}				/>
				{showModalArmazem && (
					<SelectModal
						title="Selecionar Armazém"
						url={`http://209.97.151.222:8003/api/v1/armazem/?empresa=${form.empresa}&filial=${form.filial}`} // URL da API para buscar armazéns
						displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`} // Define como exibir os itens
						onSelect={(armazem: { codigo: string; descricao: string }) => {
							setForm((prev) => ({ ...prev, armazem: armazem.codigo })); // Atualiza o campo com o valor selecionado
							setShowModalArmazem(false); // Fecha o modal
						}}
						onClose={() => setShowModalArmazem(false)} // Fecha o modal
					/>
				)}

				<InputForm
					label={<span style={{ fontWeight: 'bold' }}>Tipo *</span>}
					name="tipo"
					value={form.tipo}
					onChange={handleChange}
					maxLength={16}
					onSearch={() => setShowModalTipo(true)} // Abre o modal para consulta
					placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}				/>
				{}
				<InputForm
					label={<span style={{ fontWeight: 'bold' }}>Bloqueio *</span>}
					name="bloqueio"
					value={form.bloqueio}
					onChange={handleChange}
					maxLength={4}
					onSearch={() => setShowModalBloqueio(true)} // Abre o modal para consulta
					placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}				/>
				<InputForm
					label={<span style={{ fontWeight: 'bold' }}>Rua *</span>}
					name="rua"
					maxLength={3}
					value={form.rua}
					onChange={(e) => {
						handleChange(e);
						setForm((prev) => ({ ...prev, rua: e.target.value })); // Atualiza o estado do campo "rua"
					}}
					onBlur={() => {
						if (form.rua.length === 3) {
							//("Terceiro caractere digitado, chamando verificarOuCadastrarRua."); // Log para depuração
							verificarOuCadastrarRua(); // Chama a função apenas quando o terceiro caractere for digitado
						}
					}}
					onSearch={() => setShowModalRua(true)} // Adiciona a funcionalidade de pesquisa
					style={{
						borderColor: ruaErro ? "red" : undefined, // Define a borda vermelha em caso de erro
					}}
				/>
				<InputForm
					label={<span style={{ fontWeight: 'bold' }}>Bloco *</span>}
					name="bloco"
					value={form.bloco}
					onChange={(e) => {
						handleChange(e);
						}}
					maxLength={3}
					onBlur={() => {
						if (form.bloco.length === 3) {
							//verificarOuCadastrarBloco(); 
						}
					}} 
					onSearch={() => setShowModalBloco(true)} // Abre o modal para consulta
					style={{
						borderColor: blocoErro ? "red" : undefined, // Define a borda vermelha em caso de erro
					}}
				/>
				<InputForm
					label={<span style={{ fontWeight: 'bold' }}>Nível *</span>}
					name="nivel"
					value={form.nivel}
					onChange={handleChange}
					maxLength={3}
					onBlur={() => {
						//("Saindo do campo nível, chamando verificarOuCadastrarNivel."); // Log para depuração
						verificarOuCadastrarNivel(); // Chama a função ao sair do campo
					}} // Chama a função ao sair do campo
					onSearch={() => setShowModalNivel(true)} // Abre o modal para consulta
					style={{
						borderColor: nivelErro ? "red" : undefined, // Define a borda vermelha em caso de erro
					}}
				/>
				<InputForm
					label={<span style={{ fontWeight: 'bold' }}>Código *</span>}
					name="codigo"
					value={form.codigo}
					onChange={handleChange}
					maxLength={16} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}				/>

				{/* Botões abaixo do campo "Nível" */}
				<div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
					<BotaoPadrao
						label="Cancelar"
						type="button"
						onClick={() =>
							setForm({
								codigo: "",
								capacidade_max: "",
								capacidade_min: "",
								empresa: "",
								filial: "",
								armazem: "",
								tipo: "",
								bloqueio: "",
								rua: "",
								bloco: "",
								nivel: "",
							})
						}
						tipo="vermelho"
					/>
					<BotaoPadrao label="Salvar" type="submit" tipo="verde" onClick={undefined} />
				</div>
			</div>

			{/* Modal para selecionar empresa */}
			{showModalEmpresa && (
				<SelectModal
					title="Selecionar Empresa"
					url="http://209.97.151.222:8003/api/v1/empresa/"
					displayField={(item) => `${(item as Filial).codigo} - ${(item as Filial).nome_fantasia}`}
					onSelect={(empresa: Empresa) => {
						setForm((prev) => ({ ...prev, empresa: empresa.codigo, filial: "" }));
						setShowModalEmpresa(false);
					}}
					onClose={() => setShowModalEmpresa(false)}
				/>
			)}

			{/* Modal para selecionar filial */}
			{showModalFilial && (
				<SelectModal
					title="Selecionar Filial"
					url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
					displayField={(item) => `${(item as Filial).codigo} - ${(item as Filial).nome_fantasia}`}
					onSelect={(filial) => {
						setForm((prev) => ({ ...prev, filial: filial.codigo }));
						setShowModalFilial(false);
					}}
					onClose={() => setShowModalFilial(false)}
				/>
			)}

			{/* Modal para selecionar tipo */}
			{showModalTipo && (
				<SelectModal
					title="Selecionar Tipo"
					url={`http://209.97.151.222:8003/api/v1/endereco-tipo/?empresa=${form.empresa}&filial=${form.filial}`}
					displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
					onSelect={(tipo) => {
						setForm((prev) => ({ ...prev, tipo: tipo.codigo }));
						setShowModalTipo(false);
					}}
					onClose={() => setShowModalTipo(false)}
				/>
			)}

			{/* Modal para selecionar bloqueio */}
			{showModalBloqueio && (
				<SelectModal
					title="Selecionar Bloqueio"
					url={`http://209.97.151.222:8003/api/v1/endereco-bloqueio/?empresa=${form.empresa}&filial=${form.filial}`}
					displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
					onSelect={(bloqueio) => {
						setForm((prev) => ({ ...prev, bloqueio: bloqueio.codigo }));
						setShowModalBloqueio(false);
					}}
					onClose={() => setShowModalBloqueio(false)}
				/>
			)}

			{/* Modal para selecionar rua */}
			{showModalRua && (
				<SelectModal
					title="Selecionar Rua"
					url={`http://209.97.151.222:8003/api/v1/endereco-rua/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`}
					displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
					onSelect={(rua) => {
						setForm((prev) => ({ ...prev, rua: rua.codigo }));
						setShowModalRua(false);
					}}
					onClose={() => setShowModalRua(false)}
				/>
			)}

			{/* Modal para selecionar bloco */}
			{showModalBloco && (
				<SelectModal
					title="Selecionar Bloco"
					url={`http://209.97.151.222:8003/api/v1/endereco-bloco/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&rua=${form.rua}`}
					displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
					onSelect={(bloco: { codigo: string; descricao: string }) => {
						setForm((prev) => ({ ...prev, bloco: bloco.codigo }));
						setShowModalBloco(false);
					}}
					onClose={() => setShowModalBloco(false)}
				/>
			)}

			{/* Modal para selecionar nível */}
			{showModalNivel && (
				<SelectModal
					title="Selecionar Nível"
					url={`http://209.97.151.222:8003/api/v1/endereco-nivel/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&rua=${form.rua}&bloco=${form.bloco}`}
					displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
					onSelect={(nivel: { codigo: string; descricao: string }) => {
						setForm((prev) => ({ ...prev, nivel: nivel.codigo }));
						setShowModalNivel(false);
					}}
					onClose={() => setShowModalNivel(false)}
				/>
			)}
			 {showModalTipo && (
					  <SelectModal
						title="Selecionar Tipo"
						url={`http://209.97.151.222:8003/api/v1/endereco-tipo/?empresa=${form.empresa}&filial=${form.filial}`}
						displayField={(item: any) => `${item.codigo} - ${item.descricao}`}
						onSelect={(tipo: any) => {
						  setForm((prev) => ({ ...prev, tipo_bloqueio: tipo.codigo }));
						  setShowModalTipo(false);
						}}
						onClose={() => setShowModalTipo(false)}
					  />
			)}
		</FormCad>
	);
}