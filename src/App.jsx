
import { useEffect, useState } from "react";
import "./app.css";

function App() {
  const [busca, setBusca] = useState("");
  const [consulta, setConsulta] = useState("");
  const [pokemon, setPokemon] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const [favoritos, setFavoritos] = useState(() => {
    try {
      const salvos = localStorage.getItem("pokedex-favoritos");
      return salvos ? JSON.parse(salvos) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!consulta) return;

    async function buscarPokemon() {
      setCarregando(true);
      setErro("");
      setPokemon(null);

      try {
        const resposta = await fetch(
          `https://pokeapi.co/api/v2/pokemon/${consulta}`
        );

        if (!resposta.ok) {
          throw new Error("Pokemon não encontrado");
        }

        const dados = await resposta.json();
        setPokemon(dados);
      } catch {
        setErro("Pokémon não encontrado. Tente novamente!");
      } finally {
        setCarregando(false);
      }
    }

    buscarPokemon();
  }, [consulta]);

  useEffect(() => {
    localStorage.setItem(
      "pokedex-favoritos",
      JSON.stringify(favoritos)
    );
  }, [favoritos]);

  function pesquisar(evento) {
    evento.preventDefault();

    const pesquisa = busca.trim().toLowerCase();

    if (!pesquisa) {
      setErro("Digite o nome ou número de um Pokémon.");
      setPokemon(null);
      return;
    }

    setErro("");
    setConsulta(pesquisa);
  }

  function favoritar() {
    if (!pokemon) return;

    const jaExiste = favoritos.some(
      (item) => item.id === pokemon.id
    );

    if (!jaExiste) {
      const novoFavorito = {
        id: pokemon.id,
        nome: pokemon.name,
        imagem:
          pokemon.sprites.other["official-artwork"].front_default ||
          pokemon.sprites.front_default
      };

      setFavoritos([...favoritos, novoFavorito]);
    }
  }

  function removerFavorito(id) {
    setFavoritos(
      favoritos.filter((item) => item.id !== id)
    );
  }

  const imagemPokemon = pokemon
    ? pokemon.sprites.other["official-artwork"].front_default ||
      pokemon.sprites.front_default
    : "";

  const jaFavoritado = pokemon
    ? favoritos.some((item) => item.id === pokemon.id)
    : false;

  return (
    <div className="pagina">
      <header>
        <h1>Minha Pokédex</h1>
        <p>Encontre seus Pokémon favoritos!</p>
      </header>

      <main>
        <form className="busca" onSubmit={pesquisar}>
          <input
            type="text"
            placeholder="Digite o nome ou número do Pokémon"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
          />

          <button type="submit">Buscar</button>
        </form>

        {carregando && <p className="mensagem">Carregando...</p>}

        {erro && <p className="erro">{erro}</p>}

        {pokemon && (
          <section className="cartao">
            <h2>{pokemon.name}</h2>

            <p className="numero">Nº {pokemon.id}</p>

            <img
              className="imagem-pokemon"
              src={imagemPokemon}
              alt={pokemon.name}
            />

            <div className="tipos">
              {pokemon.types.map((tipo) => (
                <span key={tipo.type.name}>
                  {tipo.type.name}
                </span>
              ))}
            </div>

            <div className="informacoes">
              <p>Altura: {pokemon.height / 10} m</p>
              <p>Peso: {pokemon.weight / 10} kg</p>
            </div>

            <h3>Atributos base</h3>

            <div className="atributos">
              {pokemon.stats.map((atributo) => (
                <div className="atributo" key={atributo.stat.name}>
                  <span>{atributo.stat.name}</span>
                  <strong>{atributo.base_stat}</strong>
                </div>
              ))}
            </div>

            <button
              className="botao-favoritar"
              onClick={favoritar}
              disabled={jaFavoritado}
            >
              {jaFavoritado ? "Já está nos favoritos" : "Favoritar"}
            </button>
          </section>
        )}

        <section className="favoritos">
          <h2>Meus favoritos</h2>

          {favoritos.length === 0 ? (
            <p>Você ainda não tem favoritos.</p>
          ) : (
            <div className="lista-favoritos">
              {favoritos.map((item) => (
                <div className="item-favorito" key={item.id}>
                  <img src={item.imagem} alt={item.nome} />
                  <p>{item.nome}</p>

                  <button onClick={() => removerFavorito(item.id)}>
                    Remover
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>Desenvolvido por Hadassa Alves</p>
      </footer>
    </div>
  );
}

export default App;
