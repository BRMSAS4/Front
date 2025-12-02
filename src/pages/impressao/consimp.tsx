import React, { useState, useEffect } from "react";
import { useUserContext } from "@/contexts/UserContext";
import { apiClient } from "@/services/api/apiClient";
import SelectModal from "@/components/GetApi/ModalGet";
import InputForm from "@/components/Form/InputForm";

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

interface Impressora {
	id: number;
	codigo: string;
	ip_local: string;
	ip_publico: string;
	porta: string;
	ativo: boolean;
	data_insert: string;
	data_update: string;
	empresa: number;
	filial: number;
}

const styles = {
	container: {
		maxWidth: "900px",
		margin: "2rem auto",
		padding: "1.5rem",
		background: "#fff",
		borderRadius: "8px",
		boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
		fontFamily: "Arial, sans-serif",
	} as React.CSSProperties,
	title: {
		marginBottom: "1.5rem",
		color: "#333",
		fontWeight: "bold",
		fontSize: "1.5rem",
		textAlign: "center",
	} as React.CSSProperties,
	form: {
		display: "flex",
		gap: "1rem",
		marginBottom: "1.5rem",
		alignItems: "center",
	} as React.CSSProperties,
	input: {
		padding: "0.5rem",
		border: "1px solid #ccc",
		borderRadius: "6px",
		fontSize: "1rem",
		width: "150px",
	} as React.CSSProperties,
	button: {
		padding: "0.5rem 1rem",
		background: "#1976d2",
		color: "#fff",
		border: "none",
		borderRadius: "6px",
		cursor: "pointer",
		fontWeight: "bold",
		fontSize: "1rem",
		transition: "background 0.2s",
	} as React.CSSProperties,
	buttonDisabled: {
		background: "#b0bec5",
		cursor: "not-allowed",
	} as React.CSSProperties,
	table: {
		width: "100%",
		borderCollapse: "collapse",
		marginTop: "1rem",
		fontSize: "1rem",
	} as React.CSSProperties,
	th: {
		border: "1px solid #ccc",
		padding: "0.8rem",
		background: "#f5f5f5",
		fontWeight: "bold",
		textAlign: "left",
	} as React.CSSProperties,
	td: {
		border: "1px solid #ccc",
		padding: "0.8rem",
	} as React.CSSProperties,
	trActive: {
		background: "#e8f5e9",
	} as React.CSSProperties,
	trInactive: {
		background: "#ffebee",
	} as React.CSSProperties,
	trEven: {
		background: "#f9f9f9",
	} as React.CSSProperties,
	erro: {
		color: "#d32f2f",
		marginBottom: "1rem",
		fontWeight: "bold",
		textAlign: "center",
	} as React.CSSProperties,
	empty: {
		marginTop: "1.5rem",
		color: "#888",
		fontStyle: "italic",
		textAlign: "center",
	} as React.CSSProperties,
};

const ConsultaImpressora: React.FC = () => {
	const [impressoras, setImpressoras] = useState<Impressora[]>([]);
	const [loading, setLoading] = useState(false);
	const [erro, setErro] = useState("");
	const { empresaSelecionada, filialSelecionada } = useUserContext(); // Obtém empresa e filial do contexto
	const [form, setForm] = useState<any>({
		empresa: empresaSelecionada || "",
		filial: filialSelecionada || "",
		tipo: "",
		codigo: "",
	});

	const [showModalEmpresa, setShowModalEmpresa] = useState(false);
	const [showModalFilial, setShowModalFilial] = useState(false);

	useEffect(() => {
		if (form.empresa && form.filial) {
			consultarImpressoras();
		}
	}, [form.empresa, form.filial]);

	const consultarImpressoras = async () => {
		setLoading(true);
		setErro("");
		try {
			// Garante que os parâmetros sejam enviados corretamente
			const response = await apiClient.get(
				`/setup-printer/printer/?empresa=${form.empresa}&filial=${form.filial}`
			);
			// Ajusta para garantir que o array seja sempre definido
			setImpressoras(response.data.results || []);
		} catch (err: any) {
			setErro("Erro ao consultar impressoras.");
		}
		setLoading(false);
	};

	const handleEmpresaChange = (empresa: Empresa) => {
		setForm((prev: any) => ({
			...prev,
			empresa: empresa.codigo,
			filial: "", // Reseta a filial ao alterar a empresa
		}));
		setShowModalEmpresa(false);
	};

	const handleFilialChange = (filial: Filial) => {
		setForm((prev: any) => ({
			...prev,
			filial: filial.codigo,
		}));
		setShowModalFilial(false);
	};

	return (
		<div style={styles.container}>
			<h2 style={styles.title}>Consulta de Impressoras</h2>
			<div style={styles.form}>
				<InputForm
					label="Empresa"
					name="empresa"
					placeholder="Selecione a empresa"
					value={form.empresa}
					onSearch={() => setShowModalEmpresa(true)}
					style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }}
					onChange={undefined}
					flex={undefined}
					maxLength={undefined}
					estiloColunas={undefined}
				/>
				{showModalEmpresa && (
					<SelectModal
						title="Selecionar Empresa"
						url="http://209.97.151.222:8003/api/v1/empresa/"
						displayField={(item: Empresa) =>
							`${item.codigo} - ${item.nome_fantasia}`
						}
						onSelect={handleEmpresaChange}
						onClose={() => setShowModalEmpresa(false)}
					/>
				)}

				<InputForm
					label="Filial"
					name="filial"
					placeholder="Selecione a filial"
					value={form.filial}
					onSearch={() => {
						if (!form.empresa) {
							alert("Selecione primeiro uma empresa!");
							return;
						}
						setShowModalFilial(true);
					}}
					style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }}
					onChange={undefined}
					flex={undefined}
					maxLength={undefined}
					estiloColunas={undefined}
				/>
				{showModalFilial && (
					<SelectModal
						title="Selecionar Filial"
						url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
						displayField={(item: Filial) =>
							`${item.codigo} - ${item.nome_fantasia}`
						}
						onSelect={handleFilialChange}
						onClose={() => setShowModalFilial(false)}
					/>
				)}

				<button
					onClick={consultarImpressoras}
					style={{
						...styles.button,
						...(loading || !form.empresa || !form.filial
							? styles.buttonDisabled
							: {}),
					}}
					disabled={loading || !form.empresa || !form.filial}
					onMouseOver={(e) => {
						if (!(loading || !form.empresa || !form.filial)) {
							(e.currentTarget as HTMLButtonElement).style.background =
								"#1565c0";
						}
					}}
					onMouseOut={(e) => {
						if (!(loading || !form.empresa || !form.filial)) {
							(e.currentTarget as HTMLButtonElement).style.background =
								"#1976d2";
						}
					}}
				>
					Consultar
				</button>
			</div>
			{erro && <div style={styles.erro}>{erro}</div>}
			{loading && <div>Carregando...</div>}
			{impressoras.length > 0 && (
				<table style={styles.table}>
					<thead>
						<tr>
							<th style={styles.th}>Código</th>
							<th style={styles.th}>IP Local</th>
							<th style={styles.th}>IP Público</th>
							<th style={styles.th}>Porta</th>
							<th style={styles.th}>Ativo</th>
						</tr>
					</thead>
					<tbody>
						{impressoras.map((imp, idx) => (
							<tr
								key={imp.id}
								style={{
									...(imp.ativo ? styles.trActive : styles.trInactive),
									...(idx % 2 === 0 ? styles.trEven : {}),
								}}
							>
								<td style={styles.td}>{imp.codigo}</td>
								<td style={styles.td}>{imp.ip_local}</td>
								<td style={styles.td}>{imp.ip_publico}</td>
								<td style={styles.td}>{imp.porta}</td>
								<td style={styles.td}>
									{imp.ativo ? "Sim" : "Não"}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			)}
			{!loading && impressoras.length === 0 && !erro && (
				<div style={styles.empty}>Nenhuma impressora encontrada.</div>
			)}
		</div>
	);
};

export default ConsultaImpressora;
