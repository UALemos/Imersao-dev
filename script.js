let cardContainer = document.getElementById("card-container");
let allData = []; // Armazena todos os dados carregados do JSON

// Função para calcular a distância de Levenshtein
function levenshteinDistance(a, b) {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;

    const matrix = Array(a.length + 1).fill(null).map(() => Array(b.length + 1).fill(null));

    for (let i = 0; i <= a.length; i++) {
        matrix[i][0] = i;
    }

    for (let j = 0; j <= b.length; j++) {
        matrix[0][j] = j;
    }

    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,      // Deletion
                matrix[i][j - 1] + 1,      // Insertion
                matrix[i - 1][j - 1] + cost // Substitution
            );
        }
    }

    return matrix[a.length][b.length];
}


// Carrega os dados do JSON uma vez quando o DOM estiver pronto
document.addEventListener("DOMContentLoaded", async () => {
    try {
        const response = await fetch("data.json");
        allData = await response.json();
        renderizarCards(allData); // Exibe todos os cards inicialmente

        const botaoBusca = document.getElementById("botao-busca");
        botaoBusca.addEventListener("click", iniciarBusca);

        const scrollToTopBtn = document.getElementById("scroll-to-top-btn");

        window.onscroll = function() {
            if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
                scrollToTopBtn.style.display = "block";
            } else {
                scrollToTopBtn.style.display = "none";
            }
        };

        scrollToTopBtn.addEventListener("click", () => {
            document.body.scrollTop = 0; // For Safari
            document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
        });

    } catch (error) {
        console.error("Erro ao carregar os dados:", error);
    }
});

function iniciarBusca() {
    const termoBusca = document.getElementById("campo-busca").value.toLowerCase();

    if (!termoBusca) {
        renderizarCards(allData);
        return;
    }

    // Filtra os dados com base no termo de busca (correspondência exata)
    let resultados = allData.filter(item => 
        item.nome.toLowerCase().includes(termoBusca) || 
        item.descricao.toLowerCase().includes(termoBusca)
    );
    
    // Se não houver resultados exatos, tenta a busca aproximada
    if (resultados.length === 0) {
        const resultadosAproximados = allData.map(item => {
            const scoreNome = levenshteinDistance(termoBusca, item.nome.toLowerCase());
            const scoreDescricao = levenshteinDistance(termoBusca, item.descricao.toLowerCase().substring(0, termoBusca.length)); // Compara com o início da descrição
            return { ...item, score: Math.min(scoreNome, scoreDescricao) };
        })
        .filter(item => item.score < 5) // Limite de distância
        .sort((a, b) => a.score - b.score)
        .slice(0, 3); // Pega os 3 melhores resultados

        renderizarCards(resultadosAproximados, true);
    } else {
        renderizarCards(resultados);
    }
}

function renderizarCards(dados, isApproximate = false) {
    cardContainer.innerHTML = ""; // Limpa os resultados anteriores

    if (dados.length === 0) {
        cardContainer.innerHTML = '<p style="text-align: center;">Nenhum resultado encontrado.</p>';
        return;
    }

    if (isApproximate) {
        const title = document.createElement('h3');
        title.textContent = "Você quis dizer...?";
        title.style.textAlign = "center";
        title.style.width = "100%";
        cardContainer.appendChild(title);
    }

    for (let dado of dados) {
        let article = document.createElement("article");
        article.classList.add("card");
        article.innerHTML = `
            <h2>${dado.nome}</h2>
            <p><strong>Ano:</strong> ${dado.data_criacao}</p>
            <p>${dado.descricao}</p>
            <a href="${dado.link}" target="_blank" rel="noopener noreferrer">Saiba mais</a>
        `;
        cardContainer.appendChild(article);
    }
}