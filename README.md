# Partscope · LG gram Pro 16

[3D 조립도](https://gisbi-kim.github.io/gram-partscope/) · [사선 확대](https://gisbi-kim.github.io/gram-partscope/#profile) · [기판 확대](https://gisbi-kim.github.io/gram-partscope/#macro)

2026년형 16Z90U의 내부 구조를 살펴보는 비공식 교육용 WebGL 뷰어입니다. LG전자와 제휴하지 않았습니다.

드래그로 회전하고 휠로 확대합니다. 부품을 더블클릭하면 단독으로 볼 수 있습니다. **부품 확대**에서 분해 간격을 바꾸거나 측면을 확인하고 **검수 결과**에서 사진과 모델의 차이를 확인하세요.

## 근거와 한계

[LG Electronics Inc.의 FCC 내부 사진 8840833](https://fccid.io/2BO3L-16Z90U/Internal-Photos/Internal-Photos-8840833)을 기준으로 배치했습니다. 비교용 Fig. 33의 권리는 원저작자에게 있습니다. 다른 세대의 분해 영상은 형태와 표면 마감 참고용입니다. 두께와 내부 구조, 소자 식별, 핀 배열에 추정이 포함되어 있어 수리나 제조에 사용할 수 없습니다.

## 실행과 검증

저장소 루트에서 `python -m http.server 8000 --bind 127.0.0.1`을 실행하고 브라우저에서 http://127.0.0.1:8000/ 을 엽니다. WebGL 2가 필요합니다. 조립도부터 분해도, 부품 확대, 기판 확대, 실물 대조까지 전환하고 검수 결과에서 38개 그룹과 외부 이미지 맵 0개를 확인합니다.

- index.html, style.css, app.js가 화면과 조작을 담당합니다.
- model26.js, electronics.js, smd.js, ink.js가 형상과 표면 표시를 생성합니다.
- audit26.js가 사진 기준점과 모델을 비교합니다.
- vendor에 Three.js, Helvetiker, Lucide와 각 라이선스를 포함합니다.

GitHub Pages가 main 브랜치 루트를 제공합니다. 뷰어에는 별도 분석 도구가 없으며 사용자 첨부 자료와 영상 파일은 포함하지 않습니다.
