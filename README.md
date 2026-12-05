# Caminho da Fortaleza

RPG medieval em primeira pessoa, com multijogador cooperativo de até 4 pessoas, como app Android.

## Baixar o app

Em **Releases**, à direita na página do repositório, baixe o arquivo **Caminho-da-Fortaleza.apk** da versão mais nova e abra no celular.
Na primeira vez, o Android pede para permitir instalar apps do navegador ou do gerenciador de arquivos.

Cada envio para o repositório gera um APK novo sozinho em uns 3 a 5 minutos (aba **Actions**).

## Colocar os seus modelos .glb

**Jeito 1, fica no app para todo mundo:** envie os arquivos para a pasta `jogo/modelos/`:
https://github.com/Vitor-Torres-da-Rosa/Projeto-jogo-/upload/main/jogo/modelos

**Jeito 2, testar na hora, só no seu celular:** no jogo, abra **Ajustes → Modelos 3D → Importar arquivos**, escolha os .glb e toque em **Reiniciar para aplicar**.

O **nome do arquivo** diz onde o modelo entra:

| Tipo | Nomes |
|---|---|
| Inimigos | `soldado` `cavaleiro` `esqueleto` `esqueleto_arqueiro` `zumbi` `bandido` `bandido_arqueiro` `garrek` `orc` `orc_arqueiro` |
| Criaturas | `troll` `minotauro` `ciclope` `gorgona` `malvorn` `cerbero` `hidra` `dragao` (animações do dragão: `parado`, `voar`, `planar`, `decolar`, `pousar`, `cuspir_fogo`, `morder`, `rabada`, `morrer`) |
| Árvores e pedras | `pinheiro` `carvalho` `arvore_redonda` `arvore_morta` `arbusto` `tufo_grama` `pedra_media` `rocha_grande` |
| Detalhes espalhados | `tronco_caido` `toco` `cogumelos` `flor_sombra` `seixos` |
| Animais | `lobo` `lobo_alfa` `urso` `urso_garra_velha` `aranha` `cervo` `coelho` `javali` |
| Heróis | `heroi_vanguarda` `heroi_gladiador` `heroi_patrulheiro` `heroi_crepusculo` `heroi_arquimago` `heroi_piromante` `heroi_cla` `heroi_berserker` `heroi_lamina_noturna` `heroi_sombra_esmeralda` `heroi_cruzado_solar` `heroi_sentinela_prata` `heroi_oraculo_runico` `heroi_sabio_cinzas` |
| Moradores | `aldric` `mirela` `jonas` `borin` `elara` `tomas` `rolf` `marta` `anselm` `odo` `benedito` `mercador` `pipo` `lia` |
| Chão | `chao_grama` `chao_terra` `chao_estrada_pedra` `chao_rocha` `chao_areia` `chao_rocha_escura` (o jogo usa a textura de dentro do .glb) |

Animações dentro do .glb são usadas pelo nome: `parado`, `andar`, `correr`, `atacar`, `defender`, `levar_dano`, `morrer`, `mirar`, `atirar`.
Também entende os nomes em inglês (`idle`, `walk`, `run`, `attack`…).

## Pacotes extras (arquivos grandes)

O APK leva só o básico. Arquivos grandes (mais de 25 MB, até 2 GB cada) vão para a página
**Releases → Pacote extra**: https://github.com/Vitor-Torres-da-Rosa/Projeto-jogo-/releases/tag/pacote-extra
Clique no lápis (Editar), arraste os arquivos para a caixa de anexos e clique em **Update release**.
No jogo, em **Extras → Pacotes extras** (ou Ajustes), aparecem os arquivos com o tamanho e o botão de baixar.
Não precisa de APK novo: o que for colocado lá aparece sozinho no jogo.
Use nomes sem acento (`bau.glb`, `carroca.glb`). As texturas são reduzidas ao abrir (2K por padrão), sem mexer no arquivo.

**Limite de peso:** o celular não abre modelos com milhões de triângulos (o Meshy exporta até 5 milhões por padrão).
O jogo recusa qualquer modelo acima de **600 mil triângulos** e mostra o aviso em Ajustes → Modelos 3D.
Ao exportar do Meshy, escolha baixa contagem de polígonos (heróis e inimigos: 20 a 50 mil; cenário: 2 a 20 mil) e textura 2K.
Os 34 arquivos de cenário do pacote já vêm otimizados dentro do app (`jogo/modelos/`), e esses têm prioridade sobre o pacote.
Se o app fechar durante o carregamento, na abertura seguinte ele entra em **modo seguro** (sem pacotes nem importados).

Se um modelo ficar grande, pequeno ou virado de lado, ajuste em `jogo/modelos/ajustes.json`:

```json
{ "orc": { "altura": 2.1, "giro": 90 } }
```

## Tela inicial

Menu deitado, como no esboço: título em `jogo/imagens/titulo.png` (recortado da arte), dragão e cavaleiro de
`jogo/imagens/tela_inicial.jpg` à direita e os botões à esquerda (Jogar, Novo jogo, Multijogador, Configurações,
Extras, Créditos, Sair). Efeitos: brasas, raios, fogo e rugido do dragão, brilho no título e no Jogar, fumaça.

## Pastas

- `jogo/`: o jogo (index.html, jogo.js, jogo.css, assets.js) e os arquivos dele (`modelos/`, `texturas/`, `musica/`, `vegetacao/`, `libs/`, `fontes/`)
- `android/`: o app Android que abre o jogo
- `ferramentas/gerar_lista.py`: gera `jogo/arquivos.json` (roda sozinho na montagem)
- `original/jogo-original.html`: o HTML de antes, com tudo embutido (guardado só como referência)

## Chave do app

O APK é assinado com `android/chave-teste.jks`, para que cada versão nova instale por cima da anterior.
Como o repositório é público, o mais seguro é trocar por uma chave guardada em segredo no GitHub
(**Settings → Secrets → Actions**: `ASSINATURA_BASE64`, `ASSINATURA_SENHA`, `ASSINATURA_ALIAS`).
