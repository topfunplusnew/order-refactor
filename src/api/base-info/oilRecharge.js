import request from "@/utils/request";

// 新增加油卡充值记录
export function addOilRecharge(data) {
  return request({
    url: "/system/oilRecharge",
    method: "post",
    data: data,
  });
}

