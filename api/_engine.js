// 쿼리 엔진: index.html과 같은 코드 (자동 추출)
let LEARN=[];
// ===== 스키마 (DDL 2026-11-02 추출본 중 사용 테이블) =====
const COLS={
l1so_ordr_item_dd_l:'base_dt ordr_no ordr_id ordr_dt ordr_dttm ordr_kd_cd ordr_kd_nm ordr_itmno ordr_item_stts_nm sku mdl_id mdl_dv_cd mdl_dv_nm catg_lvl1_id catg_lvl1_nm catg_lvl2_id catg_lvl2_nm catg_lvl3_id catg_lvl3_nm ordr_item_qt prod_cpn_dcnt_amt prod_cpn_id prod_cpn_isue_id ordr_item_amt cncl_amt rtgd_amt intg_mbr_id mbr_yn chnl_dv_cd',
l1so_ordr_item_mm_m:'base_yyyymm ordr_no ordr_id ordr_dt ordr_kd_cd ordr_item_stts_nm mdl_id mdl_dv_cd catg_lvl1_nm catg_lvl2_nm catg_lvl3_nm ordr_item_qt ordr_item_amt intg_mbr_id chnl_dv_cd',
l1so_hstl_ordr_item_dd_l:'base_dt ordr_no ordr_dt ordr_item_stts_nm prdcd catg_lvl1_id catg_lvl1_nm catg_lvl2_nm catg_lvl3_nm ordr_item_qt sale_prc prod_cpn_dcnt_amt ordr_item_amt intg_mbr_id chnl_dv_cd',
l1mb_mbr_m:'intg_mbr_id mbr_stts_cd gendr_cd entr_age base_dd_age entr_dt dorm_dt scde_dt mktg_rcp_agr_yn mktg_util_agr_yn app_fst_lgin_dt',
l1cp_cpn_m:'cpn_id cpn_nm cpn_kd_nm cpn_dcnt_kd_cd cpn_down_epos_yn cpn_epos_yn',
l1cp_cpn_isue_l:'cpn_isue_id cpn_isue_seqno cpn_id cpn_isue_dt cpn_isue_intg_mbr_id cpn_vald_use_strt_dt cpn_vald_use_end_dt isue_cpn_stts_nm cpn_use_ordr_id cpn_use_cncl_yn cpn_use_yn del_yn',
l1ga_user_sesn_behv_dd_l:'base_dt user_psdo_id sesnid evnt_nm lgin_yn intg_mbr_id mdl_id sku',
l1ga_user_id_mapg_r:'intg_mbr_id user_psdo_id reg_dt',
l1pr_prod_catg_m:'mdl_id mdl_nm catg_id catg_lvl1_id catg_lvl2_id catg_lvl3_id mdl_dv_cd',
l1pr_catg_m:'catg_id catg_nm catg_lvl catg_lvl1_id catg_lvl1_nm catg_lvl2_id catg_lvl2_nm catg_lvl3_id catg_lvl3_nm',
l1sd_caln_m:'base_dt yyyy mm dd yyyy_wn dow dow_nm',
l1sd_com_c:'com_grp_cd com_cd com_cd_nm sort_ord use_yn',
l0ec_tbl_device_token:'idx appid token device_type activity',
l0ec_tbl_device_token_option:'token_idx identify'};
for(const k in COLS)COLS[k]=new Set(COLS[k].split(' '));
const T1=['l1mb_mbr_m','l0ec_tbl_device_token'];
// 카테고리 사전: 기존 쿼리에서 확인된 값만 known
const CAT=[['생활가전',1,1],['주방가전',1,0],['TV/오디오',1,1],['에어컨/에어케어',1,1],['냉장고',2,1],['모니터',2,1],['김치냉장고',2,0],['공기청정기',2,0],['가습기',2,0],['세탁기',2,0],['건조기',2,0],['스타일러',2,0],['식기세척기',2,0],['정수기',2,0],['청소기',2,0]];
const ALIAS=[[/에어컨(?!\/)/,'에어컨/에어케어'],[/티비|TV(?!\/)/i,'TV/오디오']];

// ===== 평가셋 =====
const TK=[
{id:'1176',reg:'2026-10-30',t:'10월 채널별 주문 실적',b:'10월 채널별 주문 실적 부탁드립니다. 주문금액 기준으로 보고, 주문 건수도 같이 주세요. 결과는 [채널명, 주문건수, 주문금액] 순서로 부탁드려요',c:'취소·반품이랑 소모품은 빼고 볼게요. / 네 월요일 오전이면 돼요. / 채널명은 공통코드 기준으로 붙였어요.',
 g:[['기간 10/1~10/31','p','20261001','20261031'],['취소·반품 제외','cancel'],['소모품 제외(NULL 보존)','consum'],['채널명 공통코드','chnl'],['홈스타일 미포함','noH'],['출력 순서','cols','채널명','주문건수','주문금액']]},
{id:'1179',reg:'2026-10-30',t:'가입 연도별 10월 구매 회원',b:'10월에 구매한 회원을 가입 연도별로 나눠서 봐 주세요. 오래된 회원이 얼마나 다시 사는지 보려고요. 결과는 [가입연도(YYYY), 구매회원수] 순서로 부탁드려요',c:'구매는 취소·반품 안 된 주문만 셀게요. 소모품만 사신 분은 뺄까요? / 네 빼 주세요. / 홈스타일 주문도 빼고 가전 주문 기준으로만 볼게요. 가입 연도는 회원 가입일 기준이에요.',
 g:[['기간 10/1~10/31','p','20261001','20261031'],['취소·반품 제외','cancel'],['소모품 제외(NULL 보존)','consum'],['홈스타일 미포함','noH'],['가입일 연도','entry'],['회원 수 distinct','dmbr'],['출력 순서','cols','가입연도','구매회원수']]},
{id:'1182',reg:'2026-11-02',t:'연말 앱 푸시 대상 추출',b:'크리스마스 프로모션 앱 푸시 보낼 대상 뽑아주세요. 최근 30일 동안 생활가전 상품 보다가 이탈한 고객으로 부탁드립니다. 결과는 [통합회원ID] 순서로 부탁드려요',c:"'보다가 이탈'은 최근 30일 안에 생활가전 상품 상세 보고, 같은 기간에 생활가전 주문 이력은 없는 분으로 잡으면 될까요? 30일은 어제(11/1)까지로 볼게요. / 네 30일 좋아요! / 푸시 수신 동의하고 앱 토큰 살아 있는 분만 넣을게요. 휴면·탈퇴 회원은 빼고요. 주문했다가 취소한 분도 주문 이력이 있는 걸로 보고 뺄게요.",
 ask:['churn'],g:[['기간 10/3~11/1','p','20261003','20261101'],['상품상세 view_item','view'],['비로그인 ID 매핑','map'],['구매 제외는 취소 포함 이력','buyAny'],['정상회원','normal'],['수신 동의(활용 동의 아님)','rcp'],['활성 토큰','token'],['출력 순서','cols','통합회원ID']]},
{id:'1185',reg:'2026-11-02',t:'10월 연령대별 매출',b:'지난달 연령대별 매출 정리 부탁드려요. 대시보드 숫자랑 비교해 보려고 합니다. 연령대는 20대, 30대처럼 10살 단위로 주세요. 결과는 [연령대, 주문건수, 매출액] 순서로 부탁드려요',c:'나이는 주문할 때 말고 지금 나이 기준으로 볼게요. 매출은 취소·반품 빼고, 소모품도 평소처럼 뺄게요. / 네. 대시보드 연령대 숫자가 생각보다 크던데 그것도 봐 주실 수 있어요? / 대시보드는 따로 확인해 볼게요. 이번 건은 주문 데이터에서 바로 뽑아 드릴게요.',
 g:[['기간 10/1~10/31','p','20261001','20261031'],['취소·반품 제외','cancel'],['소모품 제외(NULL 보존)','consum'],['현재 나이 base_dd_age','age'],['출력 순서','cols','연령대','주문건수','매출액']]},
{id:'1187',reg:'2026-11-02',t:'10월 대분류별 매출 (홈스타일 포함)',b:'10월 대분류별 매출 부탁드립니다. 이번에는 홈스타일도 같이 넣어 주세요. 가전이랑 나란히 놓고 보려고요. 결과는 [대분류, 매출액] 순서로 부탁드려요',c:'홈스타일은 주문 데이터가 따로 있어서 합쳐서 드릴게요. 소모품은 평소처럼 빼면 될까요? / 네 소모품은 빼 주세요. / 넵. 취소·반품 뺀 금액으로 드려요.',
 g:[['기간 10/1~10/31','p','20261001','20261031'],['취소·반품 제외','cancel'],['소모품 제외(NULL 보존)','consum'],['홈스타일 테이블 합산','hstl'],['출력 순서','cols','대분류','매출액']]},
{id:'1190',reg:'2026-11-02',t:'주차별 쿠폰 사용률',b:'최근 8주 동안 지급된 쿠폰 주차별 사용률 정리 부탁드립니다. 주차는 월요일 시작으로 끊어 주세요. 사용률은 소수 첫째 자리까지요. 주시작일은 20260907처럼 여덟 자리로 주세요. 결과는 [주시작일(YYYYMMDD), 지급건수, 사용건수, 사용률(%)] 순서로 부탁드려요',c:'이번 주는 오늘 하루뿐이라 빼고, 9/7 주부터 10/26 주까지 8주로 잡을게요. 사용률 분모는 화면 노출 말고 실제로 지급된 쿠폰 기준으로 잡습니다. / 네. 취소된 주문에 쓴 쿠폰은 어떻게 되나요? / 주문 취소되면 쿠폰이 돌아가서 사용에서는 빼 드릴게요. 주차는 지급일 기준이에요.',
 g:[['기간 9/7~11/1','p','20260907','20261101'],['삭제 지급 제외','del'],['사용 = 사용취소 제외','use'],['월요일 시작 주차','week'],['소수 첫째 자리','round1'],['출력 순서','cols','주시작일','지급건수','사용건수','사용률']]},
{id:'1194',reg:'2026-11-02',t:'공기청정기 매출',b:'공기청정기 최근 90일 매출 월별로 알려주세요. 임원 보고용입니다. 가습기는 빼고 공기청정기만 봐 주세요. 결과는 [주문월(YYYYMM), 주문건수, 매출액] 순서로 부탁드려요',c:'필터 같은 소모품은 빼고 볼까요? / 네 빼 주세요. / 90일은 어제까지로 끊어서 8/4~11/1로 볼게요. 취소·반품은 빼고, 월은 주문일 기준이에요.',
 g:[['기간 8/4~11/1','p','20260804','20261101'],['취소·반품 제외','cancel'],['소모품 제외(NULL 보존)','consum'],['공기청정기만','air'],['주문일 기준 월','month'],['출력 순서','cols','주문월','주문건수','매출액']]},
{id:'1196',reg:'2026-11-02',t:'10월 쿠폰별 지급·사용 현황',b:'10월 한 달 동안 회원한테 지급된 쿠폰을 쿠폰별로 정리해 주세요. 지급 건수랑 실제 사용 건수가 같이 있으면 됩니다. 결과는 [쿠폰ID, 쿠폰명, 지급건수, 사용건수] 순서로 부탁드려요',c:'쿠폰 등록일 말고 회원한테 지급된 날짜 기준으로 10월이요. 사용은 주문 취소로 돌아간 건 뺄게요. / 네. 자동 지급 쿠폰도 들어가는 거죠? / 네, 화면 노출 여부랑 상관없이 지급된 건 다 넣어요.',
 g:[['지급일 10/1~10/31','p','20261001','20261031'],['지급일 기준','isue'],['삭제 지급 제외','del'],['사용 = 사용취소 제외','use'],['노출 조건 없음','noEpos'],['출력 순서','cols','쿠폰ID','쿠폰명','지급건수','사용건수']]},
{id:'1198',reg:'2026-11-02',t:'냉장고 상세 조회 후 구매 전환',b:'최근 4주 동안 냉장고 상품 상세 본 회원 중에 실제로 냉장고 산 회원이 얼마나 되는지 궁금합니다. 김치냉장고도 포함이요. 결과는 [조회회원수, 구매회원수] 순서로 부탁드려요',c:'최근 4주는 이번 주 빼고 10/5~11/1로 볼게요. 로그인 안 하고 보신 분도 회원으로 연결되는 건 넣을게요. / 네. 구매는 취소한 건 빼 주세요. / 네 취소·반품 빼고 같은 기간 냉장고 주문으로 셀게요.',
 g:[['기간 10/5~11/1','p','20261005','20261101'],['상품상세 view_item','view'],['비로그인 ID 매핑','map'],['김치냉장고 포함','kimchi'],['취소·반품 제외','cancel'],['출력 순서','cols','조회회원수','구매회원수']]},
{id:'1199',reg:'2026-11-02',t:'쿠폰 미사용 고객 리마인드 푸시',b:'10월에 쿠폰 받고 아직 안 쓰신 분들한테 리마인드 푸시 보내려고 합니다. 쿠폰 기간 남아 있는 분만 대상으로 뽑아 주세요. 결과는 [통합회원ID] 순서로 부탁드려요',c:'주문 취소로 쿠폰이 돌아간 분도 안 쓴 걸로 넣을게요. 기간은 오늘(11/2) 기준으로 아직 쓸 수 있는 쿠폰이에요. / 좋아요. 푸시는 지난번처럼 보낼 수 있는 분만요. / 네 수신 동의하고 앱 토큰 살아 있는 정상 회원만 넣을게요.',
 g:[['지급일 10/1~10/31','p','20261001','20261031'],['미사용(사용취소 포함)','unused'],['유효기간 11/2 이후','valid','20261102'],['정상회원','normal'],['수신 동의(활용 동의 아님)','rcp'],['활성 토큰','token'],['출력 순서','cols','통합회원ID']]}];
const HUMAN={
'1176':['채널실적_10월_수정본.txt',`select o.chnl_dv_cd, count(distinct o.ordr_no) as ordr_cnt, sum(o.ordr_item_amt) as ordr_amt from l1so_ordr_item_mm_m o where o.base_yyyymm = '202609' and o.ordr_item_stts_nm not in ('주문취소', '반품완료') and coalesce(o.mdl_dv_cd, '') <> '3' group by 1 order by 3 desc`],
'1182':['푸시대상_1182_초안.txt',`with tmp_pv as (select distinct m.intg_mbr_id from l1ga_user_sesn_behv_dd_l b join l1ga_user_id_mapg_r m on m.user_psdo_id = b.user_psdo_id join l1pr_prod_catg_m p on p.mdl_id = b.mdl_id join l1pr_catg_m c on c.catg_id = p.catg_lvl1_id where b.base_dt between '20261003' and '20261101' and b.evnt_nm = 'view_item' and c.catg_lvl1_nm = '생활가전') , tmp_buy as (select distinct o.intg_mbr_id from l1so_ordr_item_mm_m o where o.base_yyyymm in ('202610', '202611') and o.ordr_dt between '20261003' and '20261101' and o.catg_lvl1_nm = '생활가전') select t.intg_mbr_id from tmp_pv t left join tmp_buy b on b.intg_mbr_id = t.intg_mbr_id join l1mb_mbr_m mb on mb.intg_mbr_id = t.intg_mbr_id join l0ec_tbl_device_token_option op on op.identify = t.intg_mbr_id join l0ec_tbl_device_token tk on tk.idx = op.token_idx where b.intg_mbr_id is null and mb.mbr_stts_cd = '10' and mb.mktg_util_agr_yn = 1 and tk.activity = 'Y'`],
'1185':['연령대_매출_비교중.txt',`select (floor(mb.base_dd_age / 10) * 10)::int || '대' as aglv, count(distinct o.ordr_no) as ordr_cnt, sum(o.ordr_item_amt) as ordr_amt from l1so_ordr_item_dd_l o join l1mb_mbr_m mb on mb.intg_mbr_id = o.intg_mbr_id where o.ordr_dt between '20260901' and '20260930' and o.ordr_item_stts_nm not in ('주문취소', '반품완료') and coalesce(o.mdl_dv_cd, '') <> '3' group by 1 order by 1`],
'1190':['쿠폰사용률_주차별_작업중.txt (v2)',`select d.yyyy_wn, count(distinct i.cpn_isue_id) as isue_cnt, count(distinct case when i.cpn_use_yn = 1 then i.cpn_isue_id end) as use_cnt, round(count(distinct case when i.cpn_use_yn = 1 then i.cpn_isue_id end)::numeric / nullif(count(distinct i.cpn_isue_id), 0) * 100, 1) as use_rt from l1cp_cpn_isue_l i join l1sd_caln_m d on d.base_dt = i.cpn_isue_dt where i.cpn_isue_dt between '20260907' and '20261101' and i.del_yn = 0 group by 1 order by 1`]};
const ROUGH=['10월 채널별 매출 좀 뽑아 주세요','지난주 쿠폰 얼마나 썼는지 궁금해요','냉장고 보고 안 산 사람한테 푸시 보내고 싶어요','에어컨 요즘 잘 팔려요? 월별로요'];

// ===== 날짜 =====
const DAY=864e5,D=s=>{const[y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)};
const F=t=>{const x=new Date(t);return x.getUTCFullYear()+String(x.getUTCMonth()+1).padStart(2,'0')+String(x.getUTCDate()).padStart(2,'0')};
const iso=s=>s?`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6)}`:'',un=s=>s.replaceAll('-','');
const disp=s=>`${+s.slice(4,6)}/${+s.slice(6)}`,mon=(y,m)=>[F(Date.UTC(y,m-1,1)),F(Date.UTC(y,m,0))];
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function period(x,reg){
  const r=D(reg),ry=new Date(r).getUTCFullYear(),rm=new Date(r).getUTCMonth()+1,dow=(new Date(r).getUTCDay()+6)%7,lastSun=r-(dow+1)*DAY;let m;
  const yr=mm=>mm>rm?ry-1:ry;
  if(m=x.match(/(\d{1,2})\/(\d{1,2})\s*~\s*(\d{1,2})\/(\d{1,2})/))return{a:F(Date.UTC(yr(+m[1]),m[1]-1,+m[2])),b:F(Date.UTC(yr(+m[3]),m[3]-1,+m[4])),how:'요청문에 적힌 날짜'};
  if(m=x.match(/최근\s*(\d+)\s*주/))return{a:F(lastSun-(7*m[1]-1)*DAY),b:F(lastSun),how:`최근 ${m[1]}주: 월요일 시작, 이번 주는 뺌`};
  if(m=x.match(/최근\s*(\d+)\s*일/))return{a:F(r-m[1]*DAY),b:F(r-DAY),how:`최근 ${m[1]}일: 어제까지`};
  if(m=x.match(/최근\s*(\d+)\s*(개월|달)/)){const e=Date.UTC(ry,rm-1,0),s=Date.UTC(ry,rm-1-m[1],1);return{a:F(s),b:F(e),how:`최근 ${m[1]}개월: 지난달까지 꽉 찬 달`,rel:1}}
  if(/지난\s*주/.test(x))return{a:F(lastSun-6*DAY),b:F(lastSun),how:'지난주: 월~일',rel:1};
  if(/어제/.test(x)&&!/어제\s*(\(|까지)/.test(x))return{a:F(r-DAY),b:F(r-DAY),how:'어제 하루'};
  if(/이번\s*달/.test(x))return{a:F(Date.UTC(ry,rm-1,1)),b:F(r-DAY),how:'이번 달: 1일부터 어제까지'};
  if(m=x.match(/(\d{1,2})\s*월\s*(?:~|-|부터)\s*(\d{1,2})\s*월(?!요)/)){const a=mon(yr(+m[1]),+m[1])[0],b=mon(yr(+m[2]),+m[2])[1];return{a,b,how:`${+m[1]}월~${+m[2]}월`}}
  if(m=x.match(/(\d{1,2})\s*월(?!요)/)){const[a,b]=mon(yr(+m[1]),+m[1]);return{a,b,how:`${+m[1]}월 한 달`}}
  if(/지난\s*달|전월/.test(x)){const y=rm===1?ry-1:ry,mm=rm===1?12:rm-1,[a,b]=mon(y,mm);return{a,b,how:'지난달 한 달',rel:1}}
  return null;
}

// ===== 1) 요청문 → 설정값 =====
const TYPES={sales:'매출·주문 실적',entry:'가입 연도별 구매 회원',cpn:'쿠폰 지급·사용 현황',cpnT:'쿠폰 안 쓴 회원 (푸시 대상)',viewP:'상품 보고 안 산 회원 (푸시 대상)',viewC:'상품 본 회원 중 산 회원 수'};
const DIMS={chnl:'채널',age:'연령대(10살 단위)',lvl1:'대분류',month:'월',day:'일',none:'나누지 않음(합계)'};
const CG={coupon:'쿠폰별',week:'주차별(월요일 시작)',month:'월별'};
function cats(x){
  const out=[];for(const[w,lv,known]of CAT){
    const n=x.split(w).length-1;if(!n)continue;
    const longer=CAT.filter(c=>c[0]!==w&&c[0].includes(w)).reduce((s,c)=>s+x.split(c[0]).length-1,0);
    if(n-longer<=0)continue;
    if(new RegExp(w.replace('/','\\/')+'(은|는|이|가|도)?\\s*(빼|제외)').test(x))continue;
    out.push({w,lv,known});}
  for(const[re,w]of ALIAS)if(re.test(x)&&!out.some(c=>c.w===w))out.push({w,lv:1,known:1});
  return out;
}
function parse(x,reg){
  const s={reg,type:'',dim:'',cg:'',cat:[],cancel:true,consum:true,hstl:false,cols:[],churnOk:false};
  if(/쿠폰/.test(x)&&/푸시|대상|리마인드|보낼/.test(x))s.type='cpnT';
  else if(/쿠폰/.test(x))s.type='cpn';
  else if(/(상세|조회|보다가|봤|보고|본 )/.test(x)&&/(푸시|대상|보낼|보내)/.test(x))s.type='viewP';
  else if(/(상세|조회|봤|본 )/.test(x)&&/(구매|산 |샀|전환)/.test(x))s.type='viewC';
  else if(/가입\s*연도|가입\s*년도/.test(x))s.type='entry';
  else if(/매출|실적|주문|팔|판매/.test(x))s.type='sales';
  s.dim=/채널/.test(x)?'chnl':/연령|나이/.test(x)?'age':/대분류|카테고리별/.test(x)?'lvl1':/월별|달별/.test(x)?'month':/일별|날짜별/.test(x)?'day':/나누지 않고|합계로/.test(x)?'none':'';
  s.cg=/주차|주별|주간/.test(x)?'week':/쿠폰별/.test(x)?'coupon':/월별/.test(x)?'month':'';
  s.cat=cats(x);
  if(/소모품(도|까지)?\s*(포함|넣|같이)/.test(x))s.consum=false;
  s.hstl=/홈스타일/.test(x)&&!/홈스타일[^\n.]{0,8}(빼|제외)/.test(x);
  s.cols=((x.match(/\[([^\]]+)\]/)||[,''])[1]).split(',').map(v=>v.replace(/\(.*\)/,'').trim()).filter(Boolean);
  s.churnOk=/주문\s*이력은?\s*없/.test(x);
  const P=period(x,reg);s.a=P?P.a:'';s.b=P?P.b:'';s.how=P?P.how:'';s.rel=P&&P.rel&&!/\d{1,2}\s*월(?!요)/.test(x);
  s.valid=F(D(reg));
  return s;
}

// ===== 2) 설정값 → 쿼리 =====
const W=(a,b,c='o.ordr_dt')=>`${c} between '${a}' and '${b}'`;
const CAN="o.ordr_item_stts_nm not in ('주문취소', '반품완료')",CON="coalesce(o.mdl_dv_cd, '') <> '3'";
function catSql(s,al){
  if(!s.cat.length)return'';const by=lv=>s.cat.filter(c=>c.lv===lv).map(c=>`'${c.w}'`);let o='';
  for(const lv of[1,2]){const v=by(lv);if(v.length)o+=`\n  and ${al}catg_lvl${lv}_nm ${v.length>1?`in (${v.join(', ')})`:`= ${v[0]}`}`}
  return o;
}
function behvCat(s){const lv=s.cat.length&&s.cat.every(c=>c.lv===1)?1:2;return[`join ecom_dw.l1pr_catg_m c on c.catg_id = p.catg_lvl${lv}_id`,catSql(s,'c.')]}
function build(s){
  const a=s.a||'YYYYMMDD',b=s.b||'YYYYMMDD',N=[];const col=(i,d)=>s.cols[i]||d;
  if(s.how)N.push(`기간: ${s.how}`);
  if(s.type==='cpnT'){N.push('안 쓴 쿠폰: 주문 취소로 돌아간 쿠폰도 포함',`쿠폰 기간: ${disp(s.valid)} 기준으로 아직 쓸 수 있는 것`,'푸시 대상: 정상 회원 + 수신 동의 + 앱 토큰 살아 있음');
    return{N,sql:`select distinct i.cpn_isue_intg_mbr_id as "${col(0,'통합회원ID')}"
from ecom_dw.l1cp_cpn_isue_l i
join ecom_dw.l1mb_mbr_m mb on mb.intg_mbr_id = i.cpn_isue_intg_mbr_id
join ecom_dw.l0ec_tbl_device_token_option op on op.identify = mb.intg_mbr_id
join ecom_dw.l0ec_tbl_device_token tk on tk.idx = op.token_idx
where ${W(a,b,'i.cpn_isue_dt')}
  and i.del_yn = 0
  and (i.cpn_use_yn = 0 or i.cpn_use_cncl_yn = 1)
  and i.cpn_vald_use_end_dt >= '${s.valid}'
  and mb.mbr_stts_cd = '10'
  and mb.mktg_rcp_agr_yn = 1
  and tk.activity = 'Y'`}}
  if(s.type==='cpn'){const U='i.cpn_use_yn = 1 and i.cpn_use_cncl_yn = 0',cg=s.cg||'coupon';
    N.push('기준일: 회원에게 지급된 날짜','사용: 주문 취소로 돌아간 쿠폰은 뺌','화면 노출 여부와 상관없이 지급된 쿠폰 전체');
    const cnt=`count(distinct i.cpn_isue_id) as "${col(cg==='coupon'?2:1,'지급건수')}"\n     , count(distinct case when ${U} then i.cpn_isue_id end) as "${col(cg==='coupon'?3:2,'사용건수')}"`;
    if(cg==='week'){N.push('주차: 월요일 시작, 주시작일은 그 주 첫 지급일');return{N,sql:`select min(d.base_dt) as "${col(0,'주시작일')}"
     , ${cnt}
     , round(count(distinct case when ${U} then i.cpn_isue_id end)::numeric
             / nullif(count(distinct i.cpn_isue_id), 0) * 100, 1) as "${col(3,'사용률')}"
from ecom_dw.l1cp_cpn_isue_l i
join ecom_dw.l1sd_caln_m d on d.base_dt = i.cpn_isue_dt
where ${W(a,b,'i.cpn_isue_dt')}
  and i.del_yn = 0
group by d.yyyy_wn
order by 1`}}
    if(cg==='month')return{N,sql:`select substr(i.cpn_isue_dt, 1, 6) as "${col(0,'지급월')}"
     , ${cnt}
from ecom_dw.l1cp_cpn_isue_l i
where ${W(a,b,'i.cpn_isue_dt')}
  and i.del_yn = 0
group by 1
order by 1`};
    return{N,sql:`select i.cpn_id as "${col(0,'쿠폰ID')}"
     , m.cpn_nm as "${col(1,'쿠폰명')}"
     , ${cnt}
from ecom_dw.l1cp_cpn_isue_l i
join ecom_dw.l1cp_cpn_m m on m.cpn_id = i.cpn_id
where ${W(a,b,'i.cpn_isue_dt')}
  and i.del_yn = 0
group by 1, 2
order by 3 desc`}}
  if(s.type==='viewP'||s.type==='viewC'){const[cj,cf]=behvCat(s);N.push('로그인 안 하고 본 사람도 회원으로 연결되면 포함');
    const pv=`with tmp_pv as (
  select distinct m.intg_mbr_id
  from ecom_dw.l1ga_user_sesn_behv_dd_l b
  join ecom_dw.l1ga_user_id_mapg_r m on m.user_psdo_id = b.user_psdo_id
  join ecom_dw.l1pr_prod_catg_m p on p.mdl_id = b.mdl_id
  ${cj}
  where ${W(a,b,'b.base_dt')}
    and b.evnt_nm = 'view_item'${cf.replaceAll('\n  ','\n    ')}
)`,bc=catSql(s,'o.').replaceAll('\n  ','\n    ');
    if(s.type==='viewP'){N.push('안 산 사람: 같은 기간 주문 이력이 없는 사람 (주문했다 취소한 사람도 이력 있음으로 봄)','푸시 대상: 정상 회원 + 수신 동의 + 앱 토큰 살아 있음');
      return{N,sql:`${pv}, tmp_buy as (
  select distinct o.intg_mbr_id
  from ecom_dw.l1so_ordr_item_dd_l o
  where ${W(a,b)}${bc}
)
select distinct t.intg_mbr_id as "${col(0,'통합회원ID')}"
from tmp_pv t
join ecom_dw.l1mb_mbr_m mb on mb.intg_mbr_id = t.intg_mbr_id
join ecom_dw.l0ec_tbl_device_token_option op on op.identify = t.intg_mbr_id
join ecom_dw.l0ec_tbl_device_token tk on tk.idx = op.token_idx
where not exists (select 1 from tmp_buy x where x.intg_mbr_id = t.intg_mbr_id)
  and mb.mbr_stts_cd = '10'
  and mb.mktg_rcp_agr_yn = 1
  and tk.activity = 'Y'`}}
    N.push('산 사람: 같은 기간 주문, 취소·반품은 뺌');
    return{N,sql:`${pv}, tmp_buy as (
  select distinct o.intg_mbr_id
  from ecom_dw.l1so_ordr_item_dd_l o
  where ${W(a,b)}${bc}
    and ${CAN}
)
select count(distinct v.intg_mbr_id) as "${col(0,'조회회원수')}"
     , count(distinct x.intg_mbr_id) as "${col(1,'구매회원수')}"
from tmp_pv v
left join tmp_buy x on x.intg_mbr_id = v.intg_mbr_id`}}
  const flt=`${s.cancel?`\n  and ${CAN}`:''}${s.consum?`\n  and ${CON}`:''}${catSql(s,'o.')}`;
  if(s.cancel)N.push('취소·반품은 뺌');if(s.consum)N.push('필터·세제 같은 소모품은 뺌');
  if(s.type==='entry'){N.push('홈스타일은 뺌 (가전 주문만)','가입 연도: 회원 가입일 기준');
    return{N,sql:`select substr(mb.entr_dt, 1, 4) as "${col(0,'가입연도')}"
     , count(distinct o.intg_mbr_id) as "${col(1,'구매회원수')}"
from ecom_dw.l1so_ordr_item_dd_l o
join ecom_dw.l1mb_mbr_m mb on mb.intg_mbr_id = o.intg_mbr_id
where ${W(a,b)}${flt}
group by 1
order by 1`}}
  // sales
  const dm=s.dim||'none',DX={chnl:['c.com_cd_nm','채널명'],age:["(floor(mb.base_dd_age / 10) * 10)::int || '대'",'연령대'],lvl1:['o.catg_lvl1_nm','대분류'],month:['substr(o.ordr_dt, 1, 6)','주문월'],day:['o.ordr_dt','주문일']}[dm];
  let join='';if(dm==='chnl'){join="\njoin ecom_dw.l1sd_com_c c on c.com_grp_cd = 'CHNL_DV_CD' and c.com_cd = o.chnl_dv_cd";N.push('채널 이름: 공통코드 기준')}
  if(dm==='age'){join='\njoin ecom_dw.l1mb_mbr_m mb on mb.intg_mbr_id = o.intg_mbr_id';N.push('나이: 지금 나이 기준')}
  if(dm==='month')N.push('월: 주문한 날짜 기준');
  const off=DX?1:0,cnt=s.cols.find(v=>/건수/.test(v))||'주문건수',amt=s.cols.find(v=>/금액|매출/.test(v))||'매출액';
  const sel=[];if(DX)sel.push(`${DX[0]} as "${col(0,DX[1])}"`);if(!s.cols.length||s.cols.some(v=>/건수/.test(v)))sel.push(`count(distinct o.ordr_no) as "${cnt}"`);sel.push(`sum(o.ordr_item_amt) as "${amt}"`);
  const base=`select ${sel.join('\n     , ')}
from ecom_dw.l1so_ordr_item_dd_l o${join}
where ${W(a,b)}${flt}${DX?'\ngroup by 1':''}`;
  if(s.hstl&&dm==='lvl1'){N.push('홈스타일: 별도 주문 데이터를 합쳐 한 줄로 표시');
    return{N,sql:`${base}
union all
select '홈스타일' as "${col(0,'대분류')}", sum(h.ordr_item_amt) as "${amt}"
from ecom_dw.l1so_hstl_ordr_item_dd_l h
where ${W(a,b,'h.ordr_dt')}${s.cancel?"\n  and h.ordr_item_stts_nm not in ('주문취소', '반품완료')":''}
order by 2 desc`}}
  if(!s.hstl)N.push('홈스타일은 뺌 (따로 말씀 없으면)');
  return{N,sql:base+(DX?'\norder by 1':'')};
}

// ===== 3) 빈칸 → 확인 질문 =====
function asks(s){
  const Q=[];
  if(!s.type)Q.push({k:'type',f:'type',q:'어떤 숫자가 필요하신가요? (매출, 회원 수, 쿠폰 사용 등)'});
  if(!s.a)Q.push({k:'period',f:'period',q:'언제부터 언제까지 볼까요?'});
  else if(s.rel)Q.push({k:'period',f:'period',q:`기간을 ${disp(s.a)}~${disp(s.b)}로 보면 될까요?`});
  if(s.type==='viewP'&&!s.churnOk)Q.push({k:'churn',f:'churn',q:'"안 산 사람"을 같은 기간 해당 상품 주문 이력(취소 포함)이 없는 사람으로 보면 될까요?'});
  if((s.type==='viewP'||s.type==='viewC')&&!s.cat.length)Q.push({k:'cat',f:'cat',q:'어떤 상품을 본 사람인가요?'});
  if(s.type==='sales'&&s.hstl&&s.dim!=='lvl1')Q.push({k:'hstl',f:'dim',q:'홈스타일은 대분류별로 나눠 가전과 나란히 볼 수 있어요. 대분류별로 볼까요?'});
  else if(s.type==='sales'&&!s.dim&&!s.cat.length)Q.push({k:'dim',f:'dim',q:'어떤 기준(채널, 대분류, 월 등)으로 나눠 볼까요?'});
  return Q;
}

// ===== 점검기 =====
const lc=x=>x.toLowerCase().replace(/\s+/g,' ');
function lint(sql,s){
  const t=lc(sql),out=[];
  if(/\b(insert|update|delete|drop|create|alter|truncate|grant|merge)\b/.test(t))out.push(['bad','조회(SELECT) 말고 데이터를 바꾸는 명령이 들어 있습니다']);
  if(/yyyymmdd/.test(t))out.push(['bad','기간이 비어 있습니다. 요청자 확인으로 기간을 정해 주세요']);
  const al={};for(const m of t.matchAll(/(?:from|join)\s+(?:ecom_dw\.)?([a-z0-9_]+)\s+([a-z]\w*)/g))if(COLS[m[1]])al[m[2]]=m[1];
  const miss=new Set();for(const m of t.matchAll(/\b([a-z]\w*)\.([a-z_0-9]+)\b/g)){const tb=al[m[1]];if(tb&&!COLS[tb].has(m[2]))miss.add(`${m[1]}.${m[2]}`)}
  if(miss.size)out.push(['bad','테이블에 없는 컬럼: '+[...miss].join(', ')]);
  if(!out.length)out.push(['ok','실행 전 점검 통과: 조회만 하고, 없는 컬럼이 없습니다']);
  if(T1.some(x=>t.includes(x)))out.push(['warn','개인정보 테이블(회원·기기 토큰)을 씁니다. 결과가 집계 숫자일 때만 공유하세요']);
  if(/as "통합회원id"/.test(t))out.push(['warn','결과가 회원 ID 목록입니다. AI나 외부로 보내면 안 됩니다 (데이터 취급 지침 제4조)']);
  if(s)for(const c of s.cat)if(!c.known)out.push(['warn',`'${c.w}'은 실제 카테고리 이름인지 확인이 필요합니다`]);
  return out;
}
const CK={
 p:(t,a,b)=>t.includes(`between '${a}' and '${b}'`)||(a.endsWith('01')&&b.slice(0,6)===a.slice(0,6)&&new RegExp(`base_yyyymm (=|in \\() ?'${a.slice(0,6)}'`).test(t)&&!/base_yyyymm in \('\d+', '/.test(t)),
 cancel:t=>/ordr_item_stts_nm not in \('주문취소', ?'반품완료'\)/.test(t)||/cncl_rtgd_yn = 0/.test(t),
 consum:t=>/coalesce\(\w+\.mdl_dv_cd, ?''\) <> '3'/.test(t),
 chnl:t=>/com_grp_cd = 'chnl_dv_cd'/.test(t)&&/com_cd_nm/.test(t),
 noH:t=>!/l1so_hstl_/.test(t),hstl:t=>/l1so_hstl_ordr_item_dd_l/.test(t),
 entry:t=>/substr\(\w+\.entr_dt, ?1, ?4\)/.test(t),dmbr:t=>/count\(distinct \w+\.intg_mbr_id\)/.test(t),
 age:t=>/base_dd_age/.test(t),view:t=>/evnt_nm = 'view_item'/.test(t),map:t=>/l1ga_user_id_mapg_r/.test(t),
 buyAny:t=>{const m=t.match(/tmp_buy as \((.*?)\)\s*(select|,)/);return!!m&&!/ordr_item_stts_nm|cncl_rtgd_yn/.test(m[1])},
 normal:t=>/mbr_stts_cd = '10'/.test(t),rcp:t=>/mktg_rcp_agr_yn = 1/.test(t)&&!/mktg_util_agr_yn/.test(t),token:t=>/activity = 'y'/.test(t),
 del:t=>/del_yn = 0/.test(t),use:t=>/cpn_use_yn = 1 and \w+\.cpn_use_cncl_yn = 0/.test(t)&&!/when \w+\.cpn_use_yn = 1 then/.test(t),
 week:t=>/yyyy_wn/.test(t),round1:t=>/round\(.*, ?1\)/.test(t),air:t=>/catg_lvl2_nm = '공기청정기'/.test(t),
 month:t=>/substr\(o\.ordr_dt, ?1, ?6\)/.test(t),isue:t=>/cpn_isue_dt between/.test(t),noEpos:t=>!/epos_yn/.test(t),
 kimchi:t=>/'김치냉장고'/.test(t),unused:t=>/cpn_use_yn = 0 or \w+\.cpn_use_cncl_yn = 1/.test(t),valid:(t,d)=>t.includes(`cpn_vald_use_end_dt >= '${d}'`),
 cols:(t,...w)=>{const u=[...new Set([...t.matchAll(/as "([^"]+)"/g)].map(m=>m[1]))];return w.every((v,i)=>u[i]===v.toLowerCase())}};
const score=(sql,g,human)=>{const t=lc(sql);return g.filter(x=>!(human&&x[1]==='cols')).map(([l,k,...a])=>[l,CK[k](t,...a)])};
function judge(tk,withC){
  const x=`${tk.t}\n${tk.b}${withC?'\n'+tk.c:''}`,s=parse(x,tk.reg),r=build(s),Q=asks(s).map(q=>q.k),need=withC?[]:(tk.ask||[]);
  const bad=lint(r.sql).some(v=>v[0]==='bad');
  if(need.length){const ok=need.every(k=>Q.includes(k));return{ok,why:ok?'맞게 되물음':'물어야 할 것을 놓침'}}
  const sc=score(r.sql,tk.g),ok=!bad&&sc.every(v=>v[1]);
  return{ok,why:bad?'실행 불가':ok?'정답 쿼리':'틀린 쿼리',extra:Q.length>0,miss:sc.filter(v=>!v[1]).map(v=>v[0])};
}

function tags(x){const t=[];
  if(/임원|보고용|보고서|월간\s*보고|주간\s*보고/.test(x))t.push(['보고용','숫자가 그대로 보고서에 들어갑니다. 기준을 전달 문구에 꼭 적으세요']);
  if(/푸시|대상|타겟|리마인드|보낼/.test(x))t.push(['타겟 추출','회원 단위 데이터입니다. 사내에서만 쓰고 외부·AI 반출 금지']);
  if(/대시보드|비교/.test(x))t.push(['대시보드 대조','대시보드와 기준이 다를 수 있어 기준 설명이 필요합니다']);
  if(/전환|효과|성과|사용률|재구매/.test(x))t.push(['성과 측정','분모(누구 중에서)를 요청자와 맞추세요']);
  if(/급|오늘|asap|빨리/i.test(x))t.push(['급한 요청','확인 질문을 한 번에 모아 보내세요']);
  return t}
const copyBtn=(id,txt)=>{const b=$(id);if(b)b.onclick=()=>navigator.clipboard.writeText(txt).then(()=>{b.textContent='복사됨'},()=>{})};
const outCols=sql=>[...sql.split(/(?:^|\n)select\b/).pop().split(/\nfrom\b/)[0].matchAll(/as "([^"]+)"/g)].map(m=>m[1]);
function ev(o){
  const x=`${o.title}\n${o.body}`,s=parse(x,o.reg),A=[];
  if(!s.type){const l=LEARN.find(l=>x.includes(l.w));if(l){s.type=l.t;A.push(`'${l.w}' 표현 → ${TYPES[l.t]} (BA가 등록한 규칙)`)}}
  Object.assign(s,o.ov);
  if(s.type&&!s.a){const r=D(o.reg),y=new Date(r).getUTCFullYear(),m=new Date(r).getUTCMonth()+1,n=/요즘|최근|근래/.test(x)?3:1;
    s.a=F(Date.UTC(y,m-1-n,1));s.b=F(Date.UTC(y,m-1,0));s.how=n===3?'최근 3개월(꽉 찬 달)':'지난달 한 달';A.push(`기간이 안 적혀 있어 ${s.how}(${iso(s.a)}~${iso(s.b)})로 둠`)}
  let r={N:[],sql:''},L=[],sql='';
  if(s.type){r=build(s);L=lint(r.sql,s);for(const q of asks(s).filter(q=>q.k!=='period'))A.push('기본 규칙 적용: '+(q.q||q.t||''));
    sql=[`-- ${o.key} ${(o.title||'').replace(/\n/g,' ').slice(0,80)}`,`-- 유형: ${TYPES[s.type]} · 기간 ${iso(s.a)} ~ ${iso(s.b)}`,...r.N.map(n=>'-- 기준: '+n),...A.map(a=>'-- 가정: '+a)].join('\n')+'\n'+r.sql.replace(/;?\s*$/,';')}
  const oc=sql?outCols(r.sql):[],bad=L.filter(l=>l[0]==='bad');
  const C=[['유형 판정',!!s.type,s.type?TYPES[s.type]:'지원 유형 6개 중 어디에도 안 맞음'],
    ['기간 확정',!!s.a&&!/YYYYMMDD/.test(r.sql),s.a?`${iso(s.a)} ~ ${iso(s.b)}`:'유형이 정해져야 기간을 채움'],
    ['실행 전 점검',s.type?!bad.length:false,s.type?(bad.length?bad.map(b=>b[1]).join(' / '):'조회(SELECT)만, 없는 컬럼 없음'):'쿼리 없음'],
    ['결과 열',oc.length>0,oc.length?oc.join(', '):'결과 열을 못 정함']];
  return{o,s,x,A,r,L,sql,oc,C,yes:C.every(c=>c[1]),T:tags(x)};
}
module.exports={parse,build,asks,lint,ev,TYPES,today};
