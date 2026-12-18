# BA 쿼리 도우미

마케터가 Jira 티켓을 올리면 **제목과 본문만 넣어도 Redshift 닷컴 DW(`ecom_dw`)에서 바로 실행할 수 있는 SELECT 한 문장**을 만들어 주는 도구입니다.
조건이나 기간만 조금씩 바뀌어 들어오는 반복 요청을 BA가 매번 손으로 쓰는 시간을 줄이는 것이 목적입니다.

- 화면: https://ba-query-helper.vercel.app
- API: `POST https://ba-query-helper.vercel.app/api/sql`

## 동작 순서

1. **요청 분석**: 요청 유형, 기간, 상품, 나눠 볼 기준, 결과 열을 읽어 냅니다.
2. **기본 규칙 적용**: 취소·반품 제외, 소모품 제외, 홈스타일 별도 테이블, 최근 N일은 어제까지, 주는 월요일 시작.
3. **쿼리 생성**: 유형별 틀에 값을 넣어 SELECT 1문장을 만듭니다. 가정은 `-- 가정:` 주석으로 남깁니다.
4. **실행 전 점검**: SELECT만 쓰는지, DDL에 없는 컬럼이 없는지, 빈칸(`YYYYMMDD`)이 없는지 확인합니다.
5. **YES/NO 판정**: 4개 기준을 모두 통과하면 YES(바로 실행 가능)입니다.

## KPI

| 구분 | KPI | 목표 | 측정 방법 |
|---|---|---|---|
| 메인 | **결과 일치율** | 97% 이상 | 생성 쿼리와 BA 정답 쿼리를 같은 스냅샷에서 실행. 행 수 2개와 양방향 `EXCEPT` 건수 2개가 [같음, 같음, 0, 0]이면 일치. 표본 100건 |
| 보조 | 바로 실행률 (YES율) | 높을수록 | 4개 판정 기준(유형·기간·점검·결과 열)을 모두 통과한 티켓 비율 |
| 보조 | 공식 수치 정합성 | 오차 ±0.1% 이내 (잠정) | 대시보드·마트 마감 수치와 합계 비교 |
| 보조 | 실행 성공률 | 99% | 생성 쿼리가 오류 없이 실행된 비율 |
| 전제 | 보안 위반 | 0건 | 1·2등급 데이터 외부 반출, SELECT 외 구문 |

YES는 "그대로 실행된다"는 뜻이고 "숫자가 맞다"는 뜻은 아닙니다. 숫자가 맞는지는 결과 일치율로 봅니다.

### YES 판정 기준

1. **유형 판정**: 지원 유형 6개 중 하나로 정해짐 (매출·주문 실적, 가입 연도별 구매 회원, 쿠폰 지급·사용, 쿠폰 미사용 회원, 상품 조회 후 미구매 회원, 조회 후 구매 전환)
2. **기간 확정**: 요청문에서 읽음. 없으면 지난달 한 달("요즘·최근"이면 최근 3개월)로 두고 가정으로 표시
3. **실행 전 점검**: SELECT만 사용, DDL에 없는 컬럼 없음
4. **결과 열**: 결과 열 이름이 정해짐

## 관계도 (ERD)

쿼리 틀이 쓰는 `ecom_dw` 테이블과 조인 키입니다. 등급은 데이터 취급 지침 v3.0 기준입니다.

```mermaid
erDiagram
    l1so_ordr_item_dd_l {
        string ordr_no
        string ordr_dt
        string intg_mbr_id
        string chnl_dv_cd
        string mdl_id
        string mdl_dv_cd
        string catg_lvl1_nm
        string catg_lvl2_nm
        string ordr_item_stts_nm
        number ordr_item_amt
    }
    l1so_hstl_ordr_item_dd_l {
        string ordr_no
        string ordr_dt
        string catg_lvl1_nm
        string ordr_item_stts_nm
    }
    l1sd_com_c {
        string com_grp_cd
        string com_cd
        string com_cd_nm
    }
    l1sd_caln_m {
        string base_dt
        string yyyy_wn
    }
    l1mb_mbr_m {
        string intg_mbr_id
        string mbr_stts_cd
        string entr_dt
        number base_dd_age
        number mktg_rcp_agr_yn
    }
    l1cp_cpn_m {
        string cpn_id
        string cpn_nm
    }
    l1cp_cpn_isue_l {
        string cpn_isue_id
        string cpn_id
        string cpn_isue_intg_mbr_id
        string cpn_isue_dt
        number cpn_use_yn
        number cpn_use_cncl_yn
        number del_yn
    }
    l1ga_user_sesn_behv_dd_l {
        string base_dt
        string user_psdo_id
        string evnt_nm
        string mdl_id
    }
    l1ga_user_id_mapg_r {
        string user_psdo_id
        string intg_mbr_id
    }
    l1pr_prod_catg_m {
        string mdl_id
        string catg_lvl1_id
        string catg_lvl2_id
    }
    l1pr_catg_m {
        string catg_id
        string catg_lvl1_nm
        string catg_lvl2_nm
    }
    l0ec_tbl_device_token_option {
        number token_idx
        string identify
    }
    l0ec_tbl_device_token {
        number idx
        string activity
    }

    l1sd_com_c ||--o{ l1so_ordr_item_dd_l : "com_cd = chnl_dv_cd (CHNL_DV_CD)"
    l1sd_caln_m ||--o{ l1cp_cpn_isue_l : "base_dt = cpn_isue_dt (주차)"
    l1mb_mbr_m ||--o{ l1so_ordr_item_dd_l : "intg_mbr_id"
    l1cp_cpn_m ||--o{ l1cp_cpn_isue_l : "cpn_id"
    l1mb_mbr_m ||--o{ l1cp_cpn_isue_l : "intg_mbr_id = cpn_isue_intg_mbr_id"
    l1ga_user_id_mapg_r ||--o{ l1ga_user_sesn_behv_dd_l : "user_psdo_id"
    l1mb_mbr_m ||--o{ l1ga_user_id_mapg_r : "intg_mbr_id"
    l1pr_prod_catg_m ||--o{ l1ga_user_sesn_behv_dd_l : "mdl_id"
    l1pr_catg_m ||--o{ l1pr_prod_catg_m : "catg_id = catg_lvl1_id 또는 catg_lvl2_id"
    l1mb_mbr_m ||--o{ l0ec_tbl_device_token_option : "intg_mbr_id = identify"
    l0ec_tbl_device_token ||--o{ l0ec_tbl_device_token_option : "idx = token_idx"
```

| 테이블 | 내용 | 등급 |
|---|---|---|
| l1so_ordr_item_dd_l | 주문 상세(일) | 2등급 |
| l1so_hstl_ordr_item_dd_l | 홈스타일 주문 | 2등급(추정) |
| l1cp_cpn_isue_l / l1cp_cpn_m | 쿠폰 지급 / 쿠폰 마스터 | 2등급 |
| l1ga_user_sesn_behv_dd_l / l1ga_user_id_mapg_r | GA 행동 로그 / ID 매핑 | 2등급 |
| l1mb_mbr_m | 회원 | 1등급 |
| l0ec_tbl_device_token(_option) | 앱 푸시 토큰 | 1등급 |
| l1pr_prod_catg_m / l1pr_catg_m | 상품·카테고리 | 3등급(추정) |
| l1sd_com_c / l1sd_caln_m | 공통코드 / 달력 | 3등급(추정) |

## API

```
POST /api/sql
Content-Type: application/json

{ "title": "10월 채널별 매출", "body": "10월 채널별 매출 좀 뽑아 주세요", "reg": "2026-12-18" }
```

- `title`과 `body` 중 하나는 꼭 있어야 합니다. `reg`(티켓 등록일)를 빼면 오늘 날짜(KST) 기준입니다.
- Jira 형식(`summary`, `description`, `fields.summary`)도 받습니다.

응답:

```json
{
  "ok": true,
  "sql": "-- 기준: ...\nselect ... ;",
  "type": "sales",
  "period": { "from": "20261001", "to": "20261031", "how": "10월 한 달" },
  "criteria": [{ "name": "유형 판정", "pass": true, "detail": "매출·주문 실적" }],
  "assumptions": [],
  "rules": ["취소·반품은 뺌"],
  "checks": [{ "level": "ok", "msg": "실행 전 점검 통과" }]
}
```

`ok`가 false이면 `sql`이 null이고 `error`에 사유가 들어갑니다.

## 데이터 취급

- 이 도구는 쿼리 문장만 만듭니다. DB에 접속하지 않고, 결과 값을 받지도 않습니다.
- 회원 ID 목록이 나오는 쿼리(푸시 대상)는 실행 결과를 외부·AI로 보내면 안 됩니다 (지침 제4조).
- DDL과 쿼리는 지침 제6조에 따라 3등급(사내 공유)으로 취급합니다.

## 구성

```
index.html       화면 (요청 현황 · 건별 처리)
api/sql.js       POST /api/sql
api/_engine.js   쿼리 엔진 (index.html과 같은 코드)
vercel.json      헤더 설정 (noindex)
```
