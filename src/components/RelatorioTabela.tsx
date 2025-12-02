const RelatorioTabela = ({ dados }: { dados: any[] }) => {
  if (!dados || dados.length === 0) {
    return <p style={{ textAlign: "center", color: "#666" }}>Nenhum dado encontrado no relatório.</p>;
  }

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "16px" }}>
      <thead>
        <tr>
          <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Número</th>
          <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Endereço</th>
          <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Tipo Endereço</th>
          <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Movimentação</th>
          <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Quantidade</th>
          <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Descrição do Produto</th>
          <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Código do Produto</th>
          <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Código de Barras</th>
          <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>OS</th>
          <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Data de Inserção</th>
          <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Data de Atualização</th>
        </tr>
      </thead>
      <tbody>
        {dados.map((item, idx) => (
          <tr key={idx}>
            <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.numero}</td>
            <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.endereco}</td>
            <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.tipo_endereco}</td>
            <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.movimentacao}</td>
            <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.quantidade}</td>
            <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.produto_descricao}</td>
            <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.produto_codigo}</td>
            <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.produto_codigo_barras}</td>
            <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.os}</td>
            <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.data_insert}</td>
            <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.data_update}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default RelatorioTabela;