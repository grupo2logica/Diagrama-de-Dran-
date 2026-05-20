let fatias = 20;

let camadas = 6;

let raioMax;

let operacao = "AND";

let entradaAtiva = "P";

let pontos = {};

let ordemCliques = [];

let historicoResultados = [];

let camadaObrigatoria = -1;

let negarGeral = false;

let modoNegacaoManual = false;

function setup(){

    let canvasSize =
    min(windowWidth - 30, 700);

    let canvas =
    createCanvas(canvasSize, canvasSize);

    canvas.parent("canvas-container");

    textAlign(CENTER,CENTER);

    raioMax =
    (width / 2) * 0.85;

    canvas.elt.style.touchAction = "none";

    atualizarUI();
}

function draw(){

    background(8);

    translate(width / 2,height / 2);

    desenharResultado();

    desenharPreview();

    desenharPontos();

    desenharGrade();
}

function atualizarUI(){

    document
    .querySelectorAll("button")
    .forEach(btn=>{

        btn.classList.remove("active");
    });

    if(modoNegacaoManual){

        let btn =
        document.getElementById("btn¬");

        if(btn){

            btn.classList.add("active");
        }

    }else{

        let el =
        document.getElementById(
            "btn" + entradaAtiva
        );

        if(el){

            el.classList.add("active");
        }
    }

    let op =
    document.getElementById(operacao);

    if(op){

        op.classList.add("active");
    }

    document
    .getElementById("btnNegTudo")
    .classList.toggle(
        "active",
        negarGeral
    );

    atualizarTexto();
}

function atualizarTexto(){

    let box =
    document.getElementById(
        "expressao-dinamica"
    );

    if(ordemCliques.length === 0){

        box.innerText =
        "Nenhuma expressão ativa";

        return;
    }

    box.innerText =
    obterStringExpressao();
}

function setEntrada(e){

    if(!isNaN(e)){

        let n =
        parseInt(e);

        if(!historicoResultados[n - 1]){

            alert(
                `Não existe registro ${n}.`
            );

            return;
        }
    }

    entradaAtiva = e;

    atualizarUI();
}

function setOp(op){

    operacao = op;

    atualizarUI();
}

function ativarModoNegacao(){

    modoNegacaoManual =
    !modoNegacaoManual;

    atualizarUI();
}

function limparDiagrama(){

    pontos = {};

    ordemCliques = [];

    camadaObrigatoria = -1;

    negarGeral = false;

    modoNegacaoManual = false;

    entradaAtiva = "P";

    operacao = "AND";

    atualizarUI();
}

function limparLogs(){

    historicoResultados = [];

    document
    .getElementById("log-area")
    .innerHTML =
    "<b>Histórico de Expressões:</b><br>";
}

function getValorLogicoFatia(f){

    let ang =
    (TWO_PI / fatias)
    *
    (f + 0.5);

    let x = cos(ang);

    let y = sin(ang);

    if(x >= 0 && y <= 0){

        return true;
    }

    if(x < 0 && y <= 0){

        return false;
    }

    if(x < 0 && y > 0){

        return true;
    }

    return false;
}

function calcularOperacao(a,b,op){

    switch(op){

        case "AND":
        return a && b;

        case "OR":
        return a || b;

        case "IF":
        return (!a || b);

        case "IFF":
        return a === b;

        case "XOR":
        return a !== b;
    }

    return false;
}

function desenharResultado(){

    if(ordemCliques.length < 1){

        return;
    }

    let camadaBase =
    pontos[ordemCliques[0]].c;

    desenharCamada(
        camadaBase,
        false
    );

    if(ordemCliques.length >= 2){

        desenharCamada(
            camadaBase - 1,
            true
        );
    }
}

function desenharCamada(
    camada,
    inverterPrimeira
){

    if(camada <= 0){

        return;
    }

    for(let f = 0; f < fatias; f++){

        let r =
        calcularResultadoEstrutural(
            f,
            inverterPrimeira
        );

        fill(
            r
            ?
            color(46,204,113,220)
            :
            color(231,76,60,220)
        );

        noStroke();

        drawCasa(f,camada);
    }
}

function calcularResultadoEstrutural(
    fatiaAtual,
    inverterPrimeira
){

    let id1 =
    ordemCliques[0];

    /*
    =====================================
    UMA PROPOSIÇÃO
    =====================================
    */

    if(ordemCliques.length === 1){

        let valorA =
        getValorLogicoFatia(
            fatiaAtual
        );

        let valorB =
        getValorLogicoFatia(
            fatiaAtual
        );

        let pontoNegado =
        id1.startsWith("¬");

        /*
        P vs P
        */

        if(
            !modoNegacaoManual
            &&
            !pontoNegado
        ){

        }

        /*
        P vs ~P
        */

        else if(
            modoNegacaoManual
            &&
            !pontoNegado
        ){

            valorB = !valorB;
        }

        /*
        ~P vs P
        */

        else if(
            modoNegacaoManual
            &&
            pontoNegado
        ){

            valorA = !valorA;
        }

        /*
        ~P vs ~P
        */

        else if(
            !modoNegacaoManual
            &&
            pontoNegado
        ){

            valorA = !valorA;

            valorB = !valorB;
        }

        let r =
        calcularOperacao(
            valorA,
            valorB,
            operacao
        );

        if(negarGeral){

            r = !r;
        }

        return r;
    }

    /*
    =====================================
    EXPRESSÃO COMPOSTA
    =====================================
    */

    let id2 =
    ordemCliques[1];

    /*
    PRIMEIRA FIXA
    */

    let valorA =
    getValorLogicoFatia(
        pontos[id1].f
    );

    /*
    SEGUNDA SEGUE TRAJETO
    */

    let valorB =
    getValorLogicoFatia(
        fatiaAtual
    );

    /*
    NEGAR PRIMEIRA
    */

    if(id1.startsWith("¬")){

        valorA = !valorA;
    }

    /*
    NEGAR SEGUNDA
    */

    if(id2.startsWith("¬")){

        valorB = !valorB;
    }

    /*
    DUPLA CAMADA
    */

    if(inverterPrimeira){

        valorA = !valorA;
    }

    let r =
    calcularOperacao(
        valorA,
        valorB,
        operacao
    );

    if(negarGeral){

        r = !r;
    }

    return r;
}

function desenharPreview(){

    if(!isNaN(entradaAtiva)){

        desenharPreviewRegistro();

        return;
    }

    if(ordemCliques.length >= 2){

        return;
    }

    let mx =
    mouseX - width / 2;

    let my =
    mouseY - height / 2;

    let d =
    dist(mx,my,0,0);

    if(d > raioMax){

        return;
    }

    let camada;

    if(camadaObrigatoria === -1){

        camada =
        ceil(
            d /
            (raioMax / camadas)
        );

    }else{

        camada =
        camadaObrigatoria;
    }

    let alpha =
    map(
        sin(frameCount * 0.12),
        -1,
        1,
        20,
        120
    );

    noStroke();

    fill(
        125,
        60,
        255,
        alpha
    );

    for(let f = 0; f < fatias; f++){

        drawCasa(f,camada);
    }
}

function desenharPreviewRegistro(){

    let reg =
    historicoResultados[
        parseInt(entradaAtiva) - 1
    ];

    if(!reg){

        return;
    }

    let alpha =
    map(
        sin(frameCount * 0.12),
        -1,
        1,
        20,
        120
    );

    noStroke();

    fill(
        125,
        60,
        255,
        alpha
    );

    for(let f = 0; f < fatias; f++){

        let valor =
        getValorLogicoFatia(f);

        if(
            (reg.classificacao === "V" && valor)
            ||
            (reg.classificacao === "F" && !valor)
        ){

            drawCasa(f,camadas);
        }
    }
}

function drawCasa(f,c){

    let ang =
    TWO_PI / fatias;

    let a1 =
    ang * f;

    let a2 =
    a1 + ang;

    let r1 =
    (raioMax / camadas)
    *
    (c - 1);

    let r2 =
    (raioMax / camadas)
    *
    c;

    beginShape();

    for(
        let a = a1;
        a <= a2;
        a += 0.01
    ){

        vertex(
            cos(a) * r2,
            sin(a) * r2
        );
    }

    for(
        let a = a2;
        a >= a1;
        a -= 0.01
    ){

        vertex(
            cos(a) * r1,
            sin(a) * r1
        );
    }

    endShape(CLOSE);
}

function desenharGrade(){

    stroke(50);

    strokeWeight(1);

    noFill();

    for(let i = 1; i <= camadas; i++){

        ellipse(
            0,
            0,
            (raioMax / camadas)
            *
            i
            *
            2
        );
    }

    for(let i = 0; i < fatias; i++){

        let a =
        TWO_PI / fatias * i;

        line(
            0,
            0,
            cos(a) * raioMax,
            sin(a) * raioMax
        );
    }

    stroke(120);

    strokeWeight(2);

    line(-raioMax,0,raioMax,0);

    line(0,-raioMax,0,raioMax);

    fill(255);

    noStroke();

    textStyle(BOLD);

    textSize(width * 0.07);

    let off =
    raioMax * 0.8;

    text("V", off,-off);

    text("F",-off,-off);

    text("V",-off, off);

    text("F", off, off);
}

function desenharPontos(){

    for(let id in pontos){

        let p =
        pontos[id];

        let ang =
        (TWO_PI / fatias)
        *
        (p.f + 0.5);

        let r =
        (raioMax / camadas)
        *
        (p.c - 0.5);

        fill(255);

        noStroke();

        textStyle(BOLD);

        textSize(width * 0.04);

        text(
            id,
            cos(ang) * r,
            sin(ang) * r
        );
    }
}

function mousePressed(){

    handleInteracao(
        mouseX,
        mouseY
    );

    return false;
}

function touchStarted(){

    if(touches.length > 0){

        handleInteracao(
            touches[0].x,
            touches[0].y
        );
    }

    return false;
}

function handleInteracao(xIn,yIn){

    let mx =
    xIn - width / 2;

    let my =
    yIn - height / 2;

    let d =
    dist(mx,my,0,0);

    if(d > raioMax || d < 10){

        return;
    }

    let c =
    ceil(
        d /
        (raioMax / camadas)
    );

    let f =
    floor(
        (
            (
                atan2(my,mx)
                +
                TWO_PI
            )
            %
            TWO_PI
        )
        /
        (TWO_PI / fatias)
    );

    if(modoNegacaoManual){

        for(let id in pontos){

            let p =
            pontos[id];

            if(
                p.f === f
                &&
                p.c === c
            ){

                inverterPonto(id);

                atualizarUI();

                return;
            }
        }
    }

    if(ordemCliques.length === 0){

        camadaObrigatoria = c;
    }

    if(ordemCliques.length === 1){

        if(c !== camadaObrigatoria){

            return;
        }
    }

    if(ordemCliques.length >= 2){

        return;
    }

    let label =
    isNaN(entradaAtiva)
    ?
    entradaAtiva
    :
    "#" + entradaAtiva;

    pontos[label] = {f,c};

    ordemCliques.push(label);

    atualizarUI();
}

function inverterPonto(id){

    let p =
    pontos[id];

    let valorAtual =
    getValorLogicoFatia(
        p.f
    );

    let alvo =
    !valorAtual;

    let novaFatia =
    p.f;

    for(let i = 1; i <= fatias / 2; i++){

        let direita =
        (p.f + i) % fatias;

        if(
            getValorLogicoFatia(
                direita
            ) === alvo
        ){

            novaFatia = direita;

            break;
        }

        let esquerda =
        (
            p.f - i + fatias
        ) % fatias;

        if(
            getValorLogicoFatia(
                esquerda
            ) === alvo
        ){

            novaFatia = esquerda;

            break;
        }
    }

    let novoID =
    id.startsWith("¬")
    ?
    id.substring(1)
    :
    "¬" + id;

    delete pontos[id];

    pontos[novoID] = {

        f:novaFatia,

        c:p.c
    };

    let idx =
    ordemCliques.indexOf(id);

    if(idx !== -1){

        ordemCliques[idx] =
        novoID;
    }
}

function negarExpressaoInteira(){

    let distribuiuNegacao = false;

    /*
    =====================================
    MORGAN
    =====================================
    */

    if(operacao === "AND"){

        operacao = "OR";

        [...ordemCliques]
        .forEach(id=>{

            inverterPonto(id);
        });

        distribuiuNegacao = true;
    }

    else if(operacao === "OR"){

        operacao = "AND";

        [...ordemCliques]
        .forEach(id=>{

            inverterPonto(id);
        });

        distribuiuNegacao = true;
    }

    /*
    =====================================
    CONDICIONAL
    ¬(P → Q)
    =
    P ∧ ¬Q
    =====================================
    */

    else if(operacao === "IF"){

        operacao = "AND";

        if(ordemCliques[1]){

            inverterPonto(
                ordemCliques[1]
            );
        }

        distribuiuNegacao = true;
    }

    /*
    =====================================
    BICONDICIONAL
    =====================================
    */

    else if(operacao === "IFF"){

        operacao = "XOR";

        distribuiuNegacao = true;
    }

    else if(operacao === "XOR"){

        operacao = "IFF";

        distribuiuNegacao = true;
    }

    /*
    =====================================
    NEGAR GERAL
    APENAS QUANDO
    NÃO HOUVER DISTRIBUIÇÃO
    =====================================
    */

    if(!distribuiuNegacao){

        negarGeral =
        !negarGeral;
    }

    atualizarUI();
}

function obterStringExpressao(){

    if(ordemCliques.length === 0){

        return "";
    }

    let mapa = {

        AND:"∧",

        OR:"∨",

        IF:"→",

        IFF:"↔",

        XOR:"⊻"
    };

    let p =
    traduzirRegistro(
        ordemCliques[0]
    );

    let q;

    /*
    =====================================
    UMA PROPOSIÇÃO
    =====================================
    */

    if(ordemCliques.length === 1){

        let pontoNegado =
        ordemCliques[0]
        .startsWith("¬");

        /*
        P vs P
        */

        if(
            !modoNegacaoManual
            &&
            !pontoNegado
        ){

            q = p;
        }

        /*
        P vs ~P
        */

        else if(
            modoNegacaoManual
            &&
            !pontoNegado
        ){

            q = "¬" + p;
        }

        /*
        ~P vs P
        */

        else if(
            modoNegacaoManual
            &&
            pontoNegado
        ){

            q =
            removerNegacaoVisual(p);
        }

        /*
        ~P vs ~P
        */

        else{

            q = p;
        }

    }else{

        q =
        traduzirRegistro(
            ordemCliques[1]
        );
    }

    let expr =
    `(${p} ${mapa[operacao]} ${q})`;

    if(negarGeral){

        expr =
        `¬${expr}`;
    }

    return expr;
}

function removerNegacaoVisual(txt){

    if(
        txt.startsWith("¬")
    ){

        return txt.substring(1);
    }

    return txt;
}

function traduzirRegistro(valor){

    if(!valor.startsWith("#")){

        return valor.toLowerCase();
    }

    let n =
    parseInt(
        valor.replace("#","")
    );

    let reg =
    historicoResultados[n - 1];

    if(!reg){

        return valor;
    }

    return reg.texto;
}

function registrarExpressao(){

    if(ordemCliques.length < 1){

        alert(
            "Nenhuma expressão ativa."
        );

        return;
    }

    if(historicoResultados.length >= 4){

        alert(
            "Máximo de 4 registros."
        );

        return;
    }

    let expr =
    obterStringExpressao();

    let resultado =
    calcularResultadoEstrutural(
        0,
        false
    )
    ?
    "V"
    :
    "F";

    let novo = {

        numero:
        historicoResultados.length + 1,

        texto:expr,

        classificacao:resultado
    };

    historicoResultados.push(novo);

    let item =
    document.createElement("div");

    item.className =
    "log-item";

    let cor =
    resultado === "V"
    ?
    "#2ecc71"
    :
    "#e74c3c";

    item.innerHTML =
    `<b>${novo.numero}.</b>
    ${expr}
    =
    <span style="
    color:${cor};
    font-weight:bold;
    ">
    ${resultado}
    </span>`;

    document
    .getElementById("log-area")
    .appendChild(item);
}

function windowResized(){

    let canvasSize =
    min(windowWidth - 30, 700);

    resizeCanvas(
        canvasSize,
        canvasSize
    );

    raioMax =
    (width / 2) * 0.85;
}