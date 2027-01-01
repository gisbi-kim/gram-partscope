# Partscope · LG gram Pro 16

2026년형 16Z90U 시리즈의 FCC 시험기 내부를 살펴보는 비공식 교육용 WebGL 뷰어입니다. LG전자와 제휴하지 않았습니다. 하판을 열고 힌지를 위로 둔 방향입니다.

[조립도](https://gisbi-kim.github.io/gram-partscope/) · [분해도](https://gisbi-kim.github.io/gram-partscope/#exploded) · [부품 확대](https://gisbi-kim.github.io/gram-partscope/#parts) · [사선 확대](https://gisbi-kim.github.io/gram-partscope/#profile) · [기판 확대](https://gisbi-kim.github.io/gram-partscope/#macro) · [두 SSD](https://gisbi-kim.github.io/gram-partscope/#ssd) · [SSD 실물 대조](https://gisbi-kim.github.io/gram-partscope/#compare-ssd) · [검수 결과](https://gisbi-kim.github.io/gram-partscope/#audit)

## 사용법

- 드래그로 회전하고 휠로 확대합니다. 부품을 더블클릭하거나 목록에서 골라 단독으로 볼 수 있습니다. F는 화면 맞춤, /는 검색, Esc는 선택 해제 또는 복귀입니다.
- 부품 확대에서 팬과 배터리 등의 분해 간격을 바꾸고 측면을 볼 수 있습니다. 회전과 분해 경로는 시연용입니다.
- 기판 확대에서 M.2를 선택하면 소켓을, SSD 2개를 선택하면 장착 상태를 볼 수 있습니다.
- [실물 대조](https://gisbi-kim.github.io/gram-partscope/#compare)에서 부위를 선택해 사진을 겹치거나 좌우로 나눌 수 있습니다. 검수표에서 조립 사진의 위치 이름을 누르면 사진 기준점과 모델 위치를 함께 표시합니다.

## 시험기 구성과 판매 모델

[LG Electronics Inc.의 FCC 내부 사진 8840833](https://fccid.io/2BO3L16Z90U/Internal-Photos/Internal-Photos-8840833) 및 [시험보고서 EM-SR250128 §3.6.2](https://device.report/m/2bd6b1a486d8f2068ddd00187332254e41236887d6c61fa0c57c1144e4907bd7.pdf#page=13)을 참고했습니다. 시험 구성에 SSD 512 GB와 1 TB가 함께 기재돼 있습니다. 두 슬롯의 개별 용량은 확인되지 않았습니다. [국내 16Z90U-KU7WK](https://www.lge.co.kr/product/notebook/16z90u-ku7wk)는 1 TB와 확장 슬롯 1개로 안내됩니다. [LG전자 지원 자료](https://www.lge.co.kr/support/solutions-20154988332870)와 Fig. 38에서 슬롯 규격을 확인할 수 있습니다.

[LG UK K형 외형](https://www.lg.com/uk/laptops/gram-pro/16z90u-k-aub8an/)의 너비 357.7 mm로 축척을 정했습니다. [Intel Core Ultra X7 358H](https://www.intel.com/content/www/us/en/products/sku/245527/intel-core-ultra-x7-processor-358h-18m-cache-up-to-4-80-ghz/specifications.html)의 50 × 25 mm 및 [BE211 M.2 1216](https://www.intel.com/content/www/us/en/products/sku/240287/intel-wifi-7-r2-be211/specifications.html)의 16 × 12 mm는 기판 외곽에 적용한 명목값입니다.

## 검수 범위

- Fig. 33은 모델을 만드는 데 사용한 조립 사진입니다. 12개 기준점의 차이는 같은 사진과의 정렬을 보여줍니다. Fig. 53의 스피커 체결점 4개는 네 모서리를 원근 보정한 다른 사진에서 읽었습니다.
- Fig. 34, 36, 38에서 배터리 몸체와 두 기판의 긴 변을 눈금으로 추정했습니다. 사진은 원근과 경계 판독에 영향을 받으며, 외곽 보정에도 참고했습니다. 수치는 독립된 정밀 검증 결과로 해석할 수 없습니다.
- Fig. 33의 권리는 원저작자에게 있습니다. 모델에는 원본 사진을 텍스처로 사용하지 않습니다. 기판 배선, 작은 소자, 인쇄, 핀 및 나사산에는 예시가 포함됩니다. 높이와 내부 구조, 실제 체결·조립 간극은 검증하지 않았습니다. 수리·제조용 도면이나 부품 명세로 사용할 수 없습니다.

## 실행과 회귀 검사

저장소 루트에서 다음 명령을 실행하고 http://127.0.0.1:8000/ 을 엽니다. WebGL 2가 필요하며 초기화에 실패하면 사진을 제공합니다.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Node.js 22.15 이상에서 별도 패키지 설치 없이 실행할 수 있습니다.

```sh
node --test tests/*.test.mjs
```

검사는 실제 모델의 유한 좌표, 선택 단위와 행렬, SSD 체결점과 접점, 프로세서와 무선 기판 치수, 포트와 팬, 사진 좌표 변환과 화면 분할을 확인합니다. 같은 면의 전자부품은 각 기본 형상의 축 정렬 경계 상자가 작은 쪽 부피의 10%를 초과해 교차하는 쌍을 찾습니다. 인쇄·나사·반대 면은 제외합니다. 이 검사는 근사적인 중첩 경고이며 GPU 렌더링과 실물 조립 간극은 검사하지 않습니다.

- index.html, style.css, app.js는 화면과 조작을 담당합니다.
- model26.js, electronics.js, smd.js, ink.js는 형상과 표면 표시를 생성합니다.
- audit26.js와 comparison.js는 측정, 사진 정렬, 부위별 대조를 담당합니다.
- vendor에 Three.js, Helvetiker, Lucide와 각 라이선스를 포함합니다.

GitHub Pages가 main 브랜치 루트를 제공합니다. 별도 분석 도구와 사용자 첨부 자료, 분해 영상 파일은 포함하지 않습니다.

JS 또는 CSS를 바꾸면 커밋 전에 `node tools/version-assets.mjs`로 index.html의 파일 버전을 갱신하고 `node tools/version-assets.mjs --check`로 확인합니다. 같은 브라우저에서 이전 파일과 새 파일이 섞이는 것을 방지합니다.
