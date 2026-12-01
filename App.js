// Importa o componente que controla a barra superior do celular (hora, bateria e sinal)
import { StatusBar } from 'expo-status-bar';

// Importa o Hook useState do React para criar variáveis que atualizam a tela automaticamente
import { useState } from 'react';

// Importa os componentes nativos do React Native usados para montar a interface
import {
  StyleSheet,          // Cria e organiza o bloco de estilos (semelhante ao CSS)
  Text,                // Exibe qualquer texto na tela
  View,                // Funciona como uma caixa/contêiner (equivalente à <div>)
  TextInput,           // Cria o campo de digitação para o usuário informar o CEP
  TouchableOpacity,    // Cria botões clicáveis com efeito de opacidade ao tocar
  ActivityIndicator,   // Exibe a animação giratória de "carregando"
  Keyboard,            // Permite controlar o teclado do celular (ex.: fechar automaticamente)
  ScrollView,          // Permite rolar a tela caso o conteúdo fique maior que o visor
  Image,               // NOVO: Exibe imagens locais (como o ícone/logo) na tela
} from 'react-native';

// Define e exporta o componente principal do aplicativo
export default function App() {
  // Guarda o texto que o usuário digita no campo de CEP (começa vazio)
  const [cep, setCep] = useState('');

  // Guarda o objeto com os dados do endereço retornado pela API (começa nulo)
  const [endereco, setEndereco] = useState(null);

  // Controla se o app está esperando a resposta da internet (true = carregando)
  const [carregando, setCarregando] = useState(false);

  // Guarda uma mensagem de erro para exibir ao usuário caso algo dê errado
  const [erro, setErro] = useState('');

  // Função assíncrona (async) que consulta a API ViaCEP pela internet
  async function buscarCep() {
    // Fecha o teclado do celular assim que o usuário toca no botão Buscar
    Keyboard.dismiss();

    // Remove qualquer caractere que não seja número (como hífen, ponto ou espaço)
    const cepLimpo = cep.replace(/\D/g, '');

    // Verifica se o CEP digitado tem exatamente 8 dígitos numéricos
    if (cepLimpo.length !== 8) {
      // Define uma mensagem de aviso para o usuário
      setErro('Digite um CEP válido com 8 números.');
      // Limpa algum endereço antigo que estivesse na tela
      setEndereco(null);
      // Interrompe a função aqui para não chamar a API à toa
      return;
    }

    // Limpa mensagens de erro anteriores antes de iniciar a nova busca
    setErro('');
    // Limpa o resultado anterior enquanto a nova busca acontece
    setEndereco(null);
    // Ativa o ícone de carregamento na tela
    setCarregando(true);

    // Bloco try tenta executar a comunicação com a internet
    try {
      // Faz a requisição HTTP GET na API ViaCEP usando o CEP limpo na URL
      const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);

      // Converte a resposta recebida do servidor para um objeto JavaScript (JSON)
      const dados = await resposta.json();

      // O ViaCEP retorna { erro: true } quando o CEP tem 8 dígitos, mas não existe
      if (dados.erro) {
        // Mostra mensagem informando que o CEP não foi encontrado
        setErro('CEP não encontrado. Verifique os números digitados.');
      } else {
        // Salva o objeto do endereço no estado para exibir o cartão na tela
        setEndereco(dados);
      }
    } catch (e) {
      // Bloco catch captura falhas de conexão (ex.: celular sem internet)
      setErro('Erro ao conectar com o ViaCEP. Verifique sua internet.');
    } finally {
      // Bloco finally sempre executa no fim, dando certo ou errado, parando o loading
      setCarregando(false);
    }
  }

  // Função para limpar o campo de texto, o resultado e eventuais erros
  function limparCampos() {
    // Zera o texto digitado no input
    setCep('');
    // Remove o cartão de endereço da tela
    setEndereco(null);
    // Remove qualquer mensagem de erro exibida
    setErro('');
  }

  // Retorna toda a estrutura visual que será desenhada na tela do celular
  return (
    // ScrollView permite rolar a tela; keyboardShouldPersistTaps deixa clicar nos botões com teclado aberto
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

      {/* Configura os ícones da barra superior do celular na cor clara (ideal para fundo escuro) */}
      <StatusBar style="light" />

      {/* NOVO: Exibe o ícone/logo localizado na pasta assets acima do título */}
      <Image
        source={require('./assets/cep.png')} // Caminho da imagem dentro da pasta assets
        style={styles.logo}                   // Aplica largura, altura e bordas arredondadas
        resizeMode="contain"                  // Mantém a proporção original sem distorcer
      />

      {/* Título principal do aplicativo */}
      <Text style={styles.titulo}>Consulta ViaCEP</Text>

      {/* Subtítulo explicativo logo abaixo do título */}
      <Text style={styles.subtitulo}>Digite um CEP brasileiro para ver o endereço</Text>

      {/* Campo onde o usuário digita o CEP */}
      <TextInput
        style={styles.input}                  // Aplica o estilo visual da caixa de texto
        placeholder="Ex: 01001000"            // Texto de exemplo exibido quando o campo está vazio
        placeholderTextColor="#7C7C8A"        // Cor do texto de exemplo
        keyboardType="numeric"                // Abre o teclado numérico no celular
        maxLength={9}                         // Limita a digitação a no máximo 9 caracteres (com hífen)
        value={cep}                           // Liga o conteúdo do campo ao estado "cep"
        onChangeText={setCep}                 // Atualiza o estado "cep" a cada tecla digitada
      />

      {/* Caixa horizontal que coloca os botões Buscar e Limpar lado a lado */}
      <View style={styles.areaBotoes}>

        {/* Botão principal que chama a função buscarCep ao ser tocado */}
        <TouchableOpacity style={styles.botaoBuscar} onPress={buscarCep}>
          {/* Texto exibido dentro do botão Buscar */}
          <Text style={styles.textoBotao}>Buscar</Text>
        </TouchableOpacity>

        {/* Botão secundário que chama a função limparCampos ao ser tocado */}
        <TouchableOpacity style={styles.botaoLimpar} onPress={limparCampos}>
          {/* Texto exibido dentro do botão Limpar */}
          <Text style={styles.textoBotao}>Limpar</Text>
        </TouchableOpacity>

      </View>

      {/* Renderização condicional: só mostra o ícone girando se "carregando" for true */}
      {carregando && (
        // Exibe o indicador de carregamento grande na cor verde
        <ActivityIndicator size="large" color="#00B37E" style={styles.loading} />
      )}

      {/* Renderização condicional: só mostra a caixa de erro se "erro" não estiver vazio */}
      {erro !== '' && (
        // Caixa vermelha escura para destacar a mensagem de erro
        <View style={styles.caixaErro}>
          {/* Texto da mensagem de erro armazenada no estado */}
          <Text style={styles.textoErro}>{erro}</Text>
        </View>
      )}

      {/* Renderização condicional: só mostra o cartão de endereço se "endereco" tiver dados */}
      {endereco && (
        // Cartão escuro onde serão exibidos os campos retornados pelo ViaCEP
        <View style={styles.cardResultado}>

          {/* Cabeçalho interno do cartão de resultado */}
          <Text style={styles.cardTitulo}>Endereço Encontrado</Text>

          {/* Exibe o CEP formatado retornado pela API */}
          <Text style={styles.itemTexto}>
            <Text style={styles.itemLabel}>CEP: </Text>{endereco.cep}
          </Text>

          {/* Exibe o nome da rua/avenida ou "Não informado" caso venha vazio */}
          <Text style={styles.itemTexto}>
            <Text style={styles.itemLabel}>Logradouro: </Text>
            {endereco.logradouro || 'Não informado'}
          </Text>

          {/* Exibe o bairro ou "Não informado" caso o CEP seja único da cidade */}
          <Text style={styles.itemTexto}>
            <Text style={styles.itemLabel}>Bairro: </Text>
            {endereco.bairro || 'Não informado'}
          </Text>

          {/* Exibe a cidade (localidade) seguida da sigla do estado (uf) */}
          <Text style={styles.itemTexto}>
            <Text style={styles.itemLabel}>Cidade/UF: </Text>
            {endereco.localidade} - {endereco.uf}
          </Text>

          {/* Exibe o código DDD da região */}
          <Text style={styles.itemTexto}>
            <Text style={styles.itemLabel}>DDD: </Text>{endereco.ddd}
          </Text>

        </View>
      )}

    </ScrollView>
  );
}

// StyleSheet.create agrupa todos os estilos visuais do aplicativo
const styles = StyleSheet.create({
  // Estilo do contêiner principal da tela
  container: {
    flexGrow: 1,                  // Garante que o ScrollView ocupe toda a altura da tela
    backgroundColor: '#121214',   // Cor de fundo escura (tema dark)
    alignItems: 'center',         // Centraliza os elementos na horizontal
    justifyContent: 'center',     // Centraliza os elementos na vertical
    padding: 24,                  // Espaçamento interno nas quatro bordas
  },
  // NOVO: Estilo do ícone/logo exibido no topo da tela
  logo: {
    width: 84,                    // Largura da imagem em pixels lógicos
    height: 84,                   // Altura da imagem em pixels lógicos
    borderRadius: 18,             // Arredonda os cantos (estilo ícone de aplicativo)
    marginBottom: 16,             // Espaço entre o ícone e o título abaixo
  },
  // Estilo do título principal
  titulo: {
    fontSize: 28,                 // Tamanho grande para destaque
    fontWeight: 'bold',           // Texto em negrito
    color: '#FFFFFF',             // Cor branca
    marginBottom: 8,              // Espaço abaixo do título
  },
  // Estilo do subtítulo
  subtitulo: {
    fontSize: 15,                 // Tamanho médio de leitura
    color: '#A8A8B3',             // Cor cinza clara
    marginBottom: 24,             // Espaço antes do campo de digitação
    textAlign: 'center',          // Centraliza o texto se quebrar em duas linhas
  },
  // Estilo da caixa de entrada de texto (TextInput)
  input: {
    width: '100%',                // Ocupa toda a largura disponível
    backgroundColor: '#202024',   // Fundo cinza escuro para destacar do fundo da tela
    color: '#FFFFFF',             // Cor do texto digitado pelo usuário
    fontSize: 18,                 // Fonte legível no celular
    padding: 14,                  // Espaçamento interno do campo
    borderRadius: 8,              // Cantos arredondados
    borderWidth: 1,               // Espessura da borda
    borderColor: '#323238',       // Cor discreta da borda
    marginBottom: 16,             // Espaço abaixo do campo
    textAlign: 'center',          // Centraliza os números digitados
  },
  // Contêiner que organiza os dois botões na mesma linha
  areaBotoes: {
    flexDirection: 'row',         // Coloca os filhos lado a lado (em linha)
    width: '100%',                // Ocupa 100% da largura
    gap: 12,                      // Espaço entre o botão Buscar e o botão Limpar
    marginBottom: 20,             // Espaço abaixo dos botões
  },
  // Estilo do botão Buscar
  botaoBuscar: {
    flex: 1,                      // Divide a largura igualmente com o outro botão
    backgroundColor: '#00875F',   // Cor verde de ação principal
    paddingVertical: 14,          // Altura interna do botão
    borderRadius: 8,              // Cantos arredondados
    alignItems: 'center',         // Centraliza o texto dentro do botão
  },
  // Estilo do botão Limpar
  botaoLimpar: {
    flex: 1,                      // Divide a largura igualmente com o outro botão
    backgroundColor: '#323238',   // Cor cinza escura de ação secundária
    paddingVertical: 14,          // Altura interna do botão
    borderRadius: 8,              // Cantos arredondados
    alignItems: 'center',         // Centraliza o texto dentro do botão
  },
  // Estilo do texto dentro dos botões
  textoBotao: {
    color: '#FFFFFF',             // Texto branco
    fontSize: 16,                 // Tamanho padrão de botão
    fontWeight: 'bold',           // Texto em negrito
  },
  // Espaçamento do indicador de carregamento
  loading: {
    marginVertical: 20,           // Espaço acima e abaixo do spinner
  },
  // Caixa de alerta para mensagens de erro
  caixaErro: {
    width: '100%',                // Ocupa toda a largura
    backgroundColor: '#3A1619',   // Fundo vermelho bem escuro
    borderLeftWidth: 4,           // Faixa lateral esquerda de destaque
    borderLeftColor: '#F75A68',   // Cor vermelha clara na faixa lateral
    padding: 14,                  // Espaçamento interno
    borderRadius: 6,              // Cantos levemente arredondados
    marginTop: 8,                 // Espaço acima da caixa
  },
  // Texto dentro da caixa de erro
  textoErro: {
    color: '#F75A68',             // Cor vermelha clara para contraste
    fontSize: 14,                 // Tamanho legível
    textAlign: 'center',          // Centraliza a mensagem
  },
  // Cartão que exibe os dados do endereço encontrado
  cardResultado: {
    width: '100%',                // Ocupa toda a largura disponível
    backgroundColor: '#202024',   // Fundo destacado do restante da tela
    padding: 20,                  // Espaçamento interno confortável
    borderRadius: 10,             // Cantos arredondados
    borderWidth: 1,               // Borda fina
    borderColor: '#00875F',       // Borda verde indicando sucesso
    marginTop: 8,                 // Espaço acima do cartão
  },
  // Título interno do cartão de resultado
  cardTitulo: {
    fontSize: 18,                 // Tamanho de destaque
    fontWeight: 'bold',           // Negrito
    color: '#00B37E',             // Verde claro
    marginBottom: 12,             // Espaço abaixo do título do cartão
  },
  // Estilo de cada linha de informação do endereço
  itemTexto: {
    fontSize: 15,                 // Tamanho confortável para leitura
    color: '#E1E1E6',             // Branco suave
    marginBottom: 6,              // Espaço entre uma linha e outra
  },
  // Estilo dos rótulos em negrito (CEP:, Logradouro:, Bairro:)
  itemLabel: {
    fontWeight: 'bold',           // Destaca o nome do campo
    color: '#FFFFFF',             // Branco puro
  },
});