function calculateBreeding() {
    const parent1 = document.getElementById('parent1').value.trim();
    const parent2 = document.getElementById('parent2').value.trim();
    const resultDiv = document.getElementById('result');

    if (!parent1 || !parent2) {
        resultDiv.innerHTML = '<p class="error">Please enter both parent genotypes!</p>';
        return;
    }

    if (parent1.length % 2 !== 0 || parent2.length % 2 !== 0) {
        resultDiv.innerHTML = '<p class="error">Each genotype must have allele pairs (e.g., AaBb)</p>';
        return;
    }

    if (parent1.length !== parent2.length) {
        resultDiv.innerHTML = '<p class="error">Both parents must have the same number of genes!</p>';
        return;
    }

    const p1Genes = parseGenes(parent1);
    const p2Genes = parseGenes(parent2);

    if (p1Genes.length === 0 || p2Genes.length === 0) {
        resultDiv.innerHTML = '<p class="error">Invalid genotype format. Use letter pairs like AaBbCc.</p>';
        return;
    }

    const p1Gametes = getGametes(p1Genes);
    const p2Gametes = getGametes(p2Genes);

    const offspring = [];
    const offspringGrid = [];
    
    for (let g1 of p1Gametes) {
        const row = [];
        for (let g2 of p2Gametes) {
            const child = combineGametes(g1, g2);
            offspring.push(child);
            row.push(child);
        }
        offspringGrid.push(row);
    }

    const genotypeCounts = {};
    offspring.forEach(g => {
        genotypeCounts[g] = (genotypeCounts[g] || 0) + 1;
    });

    const sortedGenotypes = Object.keys(genotypeCounts).sort((a, b) => a.localeCompare(b));

    let html = '<div class="results-summary">';
    html += `<h3>Cross: ${parent1} × ${parent2}</h3>`;
    html += `<p><strong>Total possible offspring:</strong> ${offspring.length}</p>`;
    html += '</div>';

    // Show Punnett Square for monohybrid (1 gene) or dihybrid (2 genes) with dropdown
    if (p1Genes.length === 1 || p1Genes.length === 2) {
        html += generatePunnettSquareDropdown(p1Gametes, p2Gametes, offspringGrid);
    }

    // Genotype Ratios with dropdown
    html += '<div class="results-summary">';
    html += '<div class="dropdown-header" onclick="toggleSection(\'genotype\')">';
    html += '<h3 style="display: inline-block; margin: 0;">Genotype Ratios</h3>';
    html += '<span class="dropdown-arrow" id="arrow-genotype">▼</span>';
    html += '</div>';
    html += '<div id="genotypeContent" class="dropdown-content" style="display: none;">';

    for (let genotype of sortedGenotypes) {
        const count = genotypeCounts[genotype];
        const percentage = (count / offspring.length * 100).toFixed(1);
        html += `<div class="genotype-ratio"><strong>${genotype}:</strong> ${count}/${offspring.length} (${percentage}%)</div>`;
    }

    html += '</div>';
    html += '</div>';

    if (p1Genes.length > 1) {
        html += generatePhenotypeRatiosDropdown(offspring);
    }

    resultDiv.innerHTML = html;
}

function parseGenes(genotype) {
    const genes = [];
    for (let i = 0; i < genotype.length; i += 2) {
        const a = genotype[i];
        const b = genotype[i + 1];

        if (a.toUpperCase() !== b.toUpperCase()) return [];

        // Sort manually: Dominant (uppercase) first
        const sortedPair =
            a === a.toUpperCase()
                ? [a, b]
                : b === b.toUpperCase()
                ? [b, a]
                : [a, b]; // both recessive

        genes.push(sortedPair);
    }
    return genes;
}

function getGametes(genes) {
    if (genes.length === 0) return [[]];

    const [first, ...rest] = genes;
    const restGametes = getGametes(rest);
    const gametes = [];

    for (let allele of first) {
        for (let r of restGametes) {
            gametes.push([allele, ...r]);
        }
    }
    return gametes;
}

function combineGametes(g1, g2) {
    let result = "";
    for (let i = 0; i < g1.length; i++) {
        let A = g1[i];
        let B = g2[i];

        // Sort manually: Dominant (uppercase) first
        let pair =
            A === A.toUpperCase()
                ? A + B
                : B === B.toUpperCase()
                ? B + A
                : A + B;

        result += pair;
    }
    return result;
}

function generatePunnettSquareDropdown(p1Gametes, p2Gametes, offspringGrid) {
    let html = '<div class="punnett-container">';
    html += '<div class="results-summary">';
    html += '<div class="dropdown-header" onclick="toggleSection(\'punnett\')">';
    html += '<h3 style="display: inline-block; margin: 0;">Punnett Square</h3>';
    html += '<span class="dropdown-arrow" id="arrow-punnett">▼</span>';
    html += '</div>';
    html += '<div id="punnettContent" class="dropdown-content" style="display: none;">';
    html += '<table class="punnett-table">';
    
    // Header row
    html += '<tr>';
    html += '<th class="empty-cell"></th>';
    for (let g of p2Gametes) {
        html += `<th>${g.join('')}</th>`;
    }
    html += '</tr>';
    
    // Data rows
    for (let i = 0; i < p1Gametes.length; i++) {
        html += '<tr>';
        html += `<th class="header-cell">${p1Gametes[i].join('')}</th>`;
        for (let j = 0; j < p2Gametes.length; j++) {
            html += `<td>${offspringGrid[i][j]}</td>`;
        }
        html += '</tr>';
    }
    
    html += '</table>';
    html += '</div>';
    html += '</div>';
    html += '</div>';
    
    return html;
}

function toggleSection(sectionId) {
    const content = document.getElementById(sectionId + 'Content');
    const arrow = document.getElementById('arrow-' + sectionId);
    
    if (content.style.display === 'none') {
        content.style.display = 'block';
        arrow.textContent = '▲';
    } else {
        content.style.display = 'none';
        arrow.textContent = '▼';
    }
}

function generatePhenotypeRatiosDropdown(offspring) {
    const phenotypes = {};

    offspring.forEach(geno => {
        let p = "";
        for (let i = 0; i < geno.length; i += 2) {
            const a = geno[i];
            const b = geno[i + 1];

            // Dominant if any uppercase
            if (a === a.toUpperCase() || b === b.toUpperCase()) {
                p += a.toUpperCase() + "_ ";
            } else {
                const base = a.toLowerCase();
                p += base + base + " ";
            }
        }
        phenotypes[p] = (phenotypes[p] || 0) + 1;
    });

    let html = '<div class="results-summary">';
    html += '<div class="dropdown-header" onclick="toggleSection(\'phenotype\')">';
    html += '<h3 style="display: inline-block; margin: 0;">Phenotype Ratios</h3>';
    html += '<span class="dropdown-arrow" id="arrow-phenotype">▼</span>';
    html += '</div>';
    html += '<div id="phenotypeContent" class="dropdown-content" style="display: none;">';

    Object.keys(phenotypes)
        .sort()
        .forEach(p => {
            const n = phenotypes[p];
            const pct = (n / offspring.length * 100).toFixed(1);
            html += `<div class="genotype-ratio"><strong>${p}:</strong> ${n}/${offspring.length} (${pct}%)</div>`;
        });

    html += "</div>";
    html += "</div>";
    return html;
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("input").forEach(inp => {
        inp.addEventListener("keypress", e => {
            if (e.key === "Enter") calculateBreeding();
        });
    });
});