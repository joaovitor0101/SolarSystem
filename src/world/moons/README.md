# Arquitetura de Luas — FASE 2

## Status
Esta pasta contém a arquitetura preparada para implementação futura.
Nenhuma lua está ativa na Fase 1.

## Como Adicionar Luas

### 1. Ativar dados em planets.js
Descomente os objetos dentro do array `moons` de cada planeta.
Certifique-se de mudar `implemented: false` para `implemented: true`.

### 2. Implementar MoonBase.js
MoonBase segue a mesma arquitetura do PlanetBase, mas:
- O pivot de órbita é adicionado ao `group` do planeta pai, não à scene
- A distância orbital é relativa ao centro do planeta (não ao sol)
- A lua herda a inclinação do planeta pai automaticamente

### 3. Ativar nos slots
Cada arquivo em slots/ (EarthMoons.js, MarsMoons.js, etc.)
exporta uma função initMoons(planet) que cria e retorna as luas.

### 4. Chamar no Planet correspondente
Em Mercury.js, Venus.js, etc., no constructor após super():
```javascript
import { initMoons } from '../moons/slots/EarthMoons.js'
this.moons = initMoons(this)
```

## Dados Disponíveis
Todos os dados de luas já estão comentados em src/data/planets.js.
Cada entrada inclui: id, name, radius, orbitDistance, orbitSpeed,
color, textureStyle, implemented.

## Luas Planejadas por Planeta
- Terra: Luna (1 lua)
- Marte: Fobos, Deimos (2 luas)
- Júpiter: Io, Europa, Ganimedes, Calisto — Galileanas (4 luas)
- Saturno: Titã, Encélado, Reia (3 luas principais)
- Urano: Miranda, Ariel, Umbriel, Titânia, Oberon (5 luas)
- Netuno: Tritão (órbita retrógrada), Nereida (2 luas)

## Nota sobre Tritão (Netuno)
Tritão tem órbita RETRÓGRADA (sentido contrário).
Em MoonBase.js, usar orbitSpeed negativo para simular isso.
Dado já marcado em planets.js: orbitSpeed: -0.4
