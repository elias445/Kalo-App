from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.models.treino_planejado import TreinoPlanejado
from app.models.usuario import UsuarioModel
from app.schemas.treino_planejado import SemanaEscolhida
from app.use_cases.exigir_usuario import exigir_usuario
from app.use_cases.gerar_plano_treino import SEMANA, _parametros, executar_receita
from app.use_cases.listar_plano_treino import listar_plano_treino


# Divide os exercícios do dia entre os grupos escolhidos: (grupo, posição), um grupo de cada vez
def _receita(grupos: list, quantidade: int) -> list:
    total = max(quantidade, len(grupos))
    receita = []
    for indice, grupo in enumerate(grupos):
        vezes = total // len(grupos) + (1 if indice < total % len(grupos) else 0)
        receita += [(grupo, posicao) for posicao in range(vezes)]
    return receita


# Troca o treino dos dias recebidos pelos grupos escolhidos; os outros dias ficam como estão.
# Os dias de treino do perfil passam a ser os que ficaram com exercícios
def montar_semana_treino(db: Session, usuario_id, dados: SemanaEscolhida):
    exigir_usuario(db, usuario_id)
    usuario = db.query(UsuarioModel).filter(UsuarioModel.id == usuario_id).first()
    parametros = _parametros(usuario.objetivo, usuario.nivel_experiencia)
    # Quantas vezes cada grupo já apareceu, para variar os exercícios entre um dia e outro
    repetidos: dict = {}

    for escolha in sorted(dados.dias, key=lambda d: SEMANA.index(d.dia_semana)):
        db.query(TreinoPlanejado).filter(
            TreinoPlanejado.usuario_id == usuario_id,
            TreinoPlanejado.dia_semana == escolha.dia_semana,
        ).delete(synchronize_session=False)

        usados: set = set()
        treino: list = []
        for grupo, posicao in _receita(escolha.grupos, parametros["quantidade"]):
            executar_receita(db, [(grupo, posicao)], repetidos.get(grupo, 0), parametros, usados, treino)
        for grupo in escolha.grupos:
            repetidos[grupo] = repetidos.get(grupo, 0) + 1

        for ordem, (exercicio, series, repeticoes) in enumerate(treino, start=1):
            db.add(
                TreinoPlanejado(
                    usuario_id=usuario_id,
                    exercicio_id=exercicio.id,
                    dia_semana=escolha.dia_semana,
                    grupo_muscular=exercicio.grupo,
                    nome_exercicio=exercicio.nome,
                    wger_exercicio_id=exercicio.wger_id,
                    series_planejadas=series,
                    repeticoes=repeticoes,
                    carga_kg=0,
                    ordem=ordem,
                )
            )

    db.flush()
    com_treino = {
        linha[0]
        for linha in db.query(TreinoPlanejado.dia_semana).filter(TreinoPlanejado.usuario_id == usuario_id).distinct().all()
    }
    dias = [d for d in SEMANA if d in com_treino]
    if not dias:
        db.rollback()
        raise HTTPException(status_code=400, detail="Escolha o treino de pelo menos um dia")

    usuario.dias_preferidos = ",".join(dias)
    usuario.dias_treino = len(dias)
    db.commit()
    return listar_plano_treino(db, usuario_id)
