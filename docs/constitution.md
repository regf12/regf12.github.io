# Constitucion - Portfolio Rafael Emilio Guzman

> Invariantes del proyecto. coordinator mantiene este archivo
> mediante el flujo autorizado de promocion de invariantes.

## Invariantes

- INV-01 - Idioma: todas las comunicaciones y registros del proyecto
  se escriben en espanol. Motivo: regla de usuario vigente,
  confirmada por coordinator. Registrada el 2026-11-20.
- INV-02 - Fuente unica de verdad del CV: assets/data-resume.json es
  la fuente unica de verdad de los datos del curriculum. Motivo:
  decision humana confirmada por coordinator. Registrada el
  2026-11-20.
- INV-03 - Fallback de shell: cuando el shell pwsh devuelva
  "Access is denied", los agentes con node pueden ejecutar comandos
  de Git y verificacion via node child_process en lugar de bloquear
  la tarea; la falla del shell no es deriva ni autoriza cambiar la
  spec. Motivo: recurrencia 2 de shell-pwsh-access-denied en T1 y T2.
  Promovida el 2026-11-20.
- INV-04 - Veredictos: reviewer lee y comprueba solo sus propios
  veredictos; la comprobacion de integridad de veredictos de otros
  agentes corresponde al supervisor. Motivo: recurrencia 2 de
  reviewer-veredictos-lectura-todos-vs-solo-propios en T1 y T3, agravada
  por la contradiccion de agent/reviewer.md:33 frente a :132 y la skill.
  Promovida el 2026-11-20.
- INV-05 - Cadencia de microtareas: implementer ejecuta una microtarea
  por invocacion y escribe su veredicto fisico antes de pasar a la
  siguiente; agrupar microtareas en una sola invocacion rompe la cadencia
  aunque se conserven los veredictos por MT. Motivo: recurrencia 2 de
  mt-invocacion-unica-vs-un-por-mt en T2 y T4. Promovida el 2026-11-20.
- INV-06 - Veredicto por microtarea: implementer escribe un veredicto
  fisico implementer-MTn.md por cada microtarea declarada terminada,
  ademas del veredicto de nivel tarea; el veredicto de tarea no sustituye
  al de la ultima microtarea. Motivo: recurrencia 2 de
  implementer-veredicto-MT-ausente en 001/T3 y 002/T1. Promovida el
  2026-11-20.

## Uso
- planner lee los invariantes activos antes de disenar una spec.
- Un invariante se anade o cambia solo mediante el flujo autorizado
  de promocion.
- coordinator es el unico escritor.
- No modifiques un invariante para acomodar una implementacion que
  entre en conflicto con el.
- Si un invariante entra en conflicto con un requisito propuesto,
  escala mediante el proceso de decision del framework.
