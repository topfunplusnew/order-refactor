import request from "@/utils/request";

// 新增加油卡资金转移记录
export function addOilCardFundTransfer(data) {
  return request({
    url: "/system/oilCardFundTransfer",
    method: "post",
    data: data,
  });
}

