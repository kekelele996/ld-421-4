import { useEffect, useState } from "react";
import { Button, Card, Col, Form, Input, Modal, Row, Select, Space, Table, Tabs, Tag, message } from "antd";
import { StatCard } from "../components/common/StatCard";
import { StatusBadge } from "../components/common/StatusBadge";
import { useMaintenanceStore } from "../stores/maintenanceStore";
import { useEquipmentStore } from "../stores/equipmentStore";
import type { MaintenanceRecord } from "../types/maintenance";
import type { FaultStatus, FaultUrgency } from "../types/enums";

const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

export function MaintenanceManage() {
  const { records, totalCost, pendingFaults, inProgressFaults, resolvedFaults, load, reportFault, assignFault, updateFaultStatus, resolveFault } = useMaintenanceStore();
  const { items: equipmentList, load: loadEquipment } = useEquipmentStore();
  const [form] = Form.useForm();
  const [resolveForm] = Form.useForm();
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [resolveModalVisible, setResolveModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<MaintenanceRecord | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    load(activeTab === "all" ? "" : activeTab);
    loadEquipment();
  }, [activeTab]);

  const handleReportFault = async (values: { equipmentId: string; phenomenon: string; faultUrgency: FaultUrgency }) => {
    setLoading(true);
    try {
      await reportFault(values);
      message.success("故障报修提交成功");
      setReportModalVisible(false);
      form.resetFields();
      load(activeTab === "all" ? "" : activeTab);
    } catch (error) {
      message.error("提交失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  const handleAssignFault = async (values: { maintainerId: string }) => {
    if (!selectedRecord) return;
    setLoading(true);
    try {
      await assignFault(selectedRecord.id, values.maintainerId);
      message.success("分派成功");
      setAssignModalVisible(false);
      load(activeTab === "all" ? "" : activeTab);
    } catch (error) {
      message.error("分派失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  const handleResolveFault = async (values: { content: string; cost: number; result: "Pass" | "Fail" | "NeedsFollowUp" }) => {
    if (!selectedRecord) return;
    setLoading(true);
    try {
      await resolveFault(selectedRecord.id, values);
      message.success("修复完成");
      setResolveModalVisible(false);
      resolveForm.resetFields();
      load(activeTab === "all" ? "" : activeTab);
    } catch (error) {
      message.error("操作失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (record: MaintenanceRecord, status: FaultStatus) => {
    try {
      await updateFaultStatus(record.id, status);
      message.success("状态已更新");
      load(activeTab === "all" ? "" : activeTab);
    } catch (error) {
      message.error("更新失败，请重试");
    }
  };

  const getEquipmentName = (id: string) => {
    const eq = equipmentList.find((e) => e.id === id);
    return eq ? `${eq.name} (${eq.equipmentNo})` : id;
  };

  const faultRecords = records.filter((r) => r.type === "FaultRepair");
  const regularRecords = records.filter((r) => r.type !== "FaultRepair");

  const columns = [
    {
      title: "设备",
      dataIndex: "equipmentId",
      key: "equipmentId",
      render: (id: string) => getEquipmentName(id)
    },
    {
      title: "故障现象",
      dataIndex: "phenomenon",
      key: "phenomenon",
      render: (text: string) => text || "-"
    },
    {
      title: "紧急程度",
      dataIndex: "faultUrgency",
      key: "faultUrgency",
      render: (value: string) => value ? <StatusBadge value={value} /> : "-"
    },
    {
      title: "状态",
      dataIndex: "faultStatus",
      key: "faultStatus",
      render: (value: string) => value ? <StatusBadge value={value} /> : "-"
    },
    {
      title: "报修时间",
      dataIndex: "reportedAt",
      key: "reportedAt",
      render: (date: string) => date ? new Date(date).toLocaleString("zh-CN") : "-"
    },
    {
      title: "处理人",
      dataIndex: "maintainerId",
      key: "maintainerId",
      render: (id: string) => {
        const nameMap: Record<string, string> = {
          "u-admin": "管理员 高",
          "u-manager": "实验室经理 林",
          "u-researcher": "研究员 周",
          "u-student": "学生 陈"
        };
        return id ? nameMap[id] || id : "未分派";
      }
    },
    {
      title: "操作",
      key: "action",
      render: (_: unknown, record: MaintenanceRecord) => (
        <Space size="small">
          {record.faultStatus === "Pending" && (
            <Button type="link" size="small" onClick={() => { setSelectedRecord(record); setAssignModalVisible(true); }}>
              分派
            </Button>
          )}
          {record.faultStatus === "Assigned" && (
            <Button type="link" size="small" onClick={() => handleStatusUpdate(record, "InProgress")}>
              开始维修
            </Button>
          )}
          {record.faultStatus === "InProgress" && (
            <Button type="link" size="small" onClick={() => { setSelectedRecord(record); setResolveModalVisible(true); }}>
              完成修复
            </Button>
          )}
          {(record.faultStatus === "Resolved") && (
            <Button type="link" size="small" onClick={() => handleStatusUpdate(record, "Closed")}>
              关闭
            </Button>
          )}
        </Space>
      )
    }
  ];

  const regularColumns = [
    {
      title: "设备",
      dataIndex: "equipmentId",
      key: "equipmentId",
      render: (id: string) => getEquipmentName(id)
    },
    {
      title: "类型",
      dataIndex: "type",
      key: "type",
      render: (value: string) => <StatusBadge value={value} />
    },
    {
      title: "内容",
      dataIndex: "content",
      key: "content"
    },
    {
      title: "维护日期",
      dataIndex: "maintenanceDate",
      key: "maintenanceDate"
    },
    {
      title: "费用",
      dataIndex: "cost",
      key: "cost",
      render: (value: number) => `¥${value}`
    },
    {
      title: "结果",
      dataIndex: "result",
      key: "result",
      render: (value: string) => <StatusBadge value={value} />
    }
  ];

  return (
    <section style={{ padding: 24 }}>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <StatCard title="待处理故障" value={pendingFaults} />
        </Col>
        <Col span={6}>
          <StatCard title="处理中故障" value={inProgressFaults} />
        </Col>
        <Col span={6}>
          <StatCard title="已解决故障" value={resolvedFaults} />
        </Col>
        <Col span={6}>
          <StatCard title="维护总费用" value={`¥${totalCost}`} />
        </Col>
      </Row>

      <Card style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <Button type="primary" onClick={() => setReportModalVisible(true)}>
            提交故障报修
          </Button>
        </div>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="全部故障" key="all">
            <Table
              dataSource={faultRecords}
              columns={columns}
              rowKey="id"
              locale={{ emptyText: "暂无故障记录" }}
            />
          </TabPane>
          <TabPane tab="待分派" key="Pending">
            <Table
              dataSource={faultRecords.filter((r) => r.faultStatus === "Pending")}
              columns={columns}
              rowKey="id"
              locale={{ emptyText: "暂无待分派故障" }}
            />
          </TabPane>
          <TabPane tab="处理中" key="InProgress">
            <Table
              dataSource={faultRecords.filter((r) => r.faultStatus === "Assigned" || r.faultStatus === "InProgress")}
              columns={columns}
              rowKey="id"
              locale={{ emptyText: "暂无处理中故障" }}
            />
          </TabPane>
          <TabPane tab="已完成" key="Resolved">
            <Table
              dataSource={faultRecords.filter((r) => r.faultStatus === "Resolved" || r.faultStatus === "Closed")}
              columns={columns}
              rowKey="id"
              locale={{ emptyText: "暂无已完成故障" }}
            />
          </TabPane>
          <TabPane tab="常规维护" key="regular">
            <Table
              dataSource={regularRecords}
              columns={regularColumns}
              rowKey="id"
              locale={{ emptyText: "暂无常规维护记录" }}
            />
          </TabPane>
        </Tabs>
      </Card>

      <Modal
        title="提交故障报修"
        open={reportModalVisible}
        onCancel={() => setReportModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleReportFault}>
          <Form.Item
            name="equipmentId"
            label="选择设备"
            rules={[{ required: true, message: "请选择报修设备" }]}
          >
            <Select placeholder="请选择设备">
              {equipmentList.map((eq) => (
                <Option key={eq.id} value={eq.id}>
                  {eq.name} ({eq.equipmentNo}) - {eq.location}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="phenomenon"
            label="故障现象描述"
            rules={[{ required: true, message: "请描述故障现象" }]}
          >
            <TextArea rows={4} placeholder="请详细描述设备故障现象..." />
          </Form.Item>
          <Form.Item
            name="faultUrgency"
            label="紧急程度"
            rules={[{ required: true, message: "请选择紧急程度" }]}
            initialValue="Medium"
          >
            <Select>
              <Option value="Low">
                <Tag color="green">低</Tag> - 不影响正常使用
              </Option>
              <Option value="Medium">
                <Tag color="gold">中</Tag> - 部分功能受限
              </Option>
              <Option value="High">
                <Tag color="orange">高</Tag> - 影响正常使用
              </Option>
              <Option value="Critical">
                <Tag color="red">紧急</Tag> - 完全故障/安全隐患
              </Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                提交报修
              </Button>
              <Button onClick={() => setReportModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="分派维修任务"
        open={assignModalVisible}
        onCancel={() => setAssignModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form layout="vertical" onFinish={handleAssignFault}>
          <Form.Item label="故障设备">
            <div>{selectedRecord && getEquipmentName(selectedRecord.equipmentId)}</div>
          </Form.Item>
          <Form.Item label="故障现象">
            <div>{selectedRecord?.phenomenon}</div>
          </Form.Item>
          <Form.Item
            name="maintainerId"
            label="选择处理人"
            rules={[{ required: true, message: "请选择处理人" }]}
          >
            <Select placeholder="请选择处理人">
              <Option value="u-admin">管理员 高</Option>
              <Option value="u-manager">实验室经理 林</Option>
              <Option value="u-researcher">研究员 周</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                确认分派
              </Button>
              <Button onClick={() => setAssignModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="完成维修"
        open={resolveModalVisible}
        onCancel={() => setResolveModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={resolveForm} layout="vertical" onFinish={handleResolveFault}>
          <Form.Item label="故障设备">
            <div>{selectedRecord && getEquipmentName(selectedRecord.equipmentId)}</div>
          </Form.Item>
          <Form.Item
            name="content"
            label="维修内容"
            rules={[{ required: true, message: "请填写维修内容" }]}
          >
            <TextArea rows={4} placeholder="请描述维修过程和更换的部件..." />
          </Form.Item>
          <Form.Item
            name="cost"
            label="维修费用 (元)"
            rules={[{ required: true, message: "请填写维修费用" }]}
            initialValue={0}
          >
            <Input type="number" min={0} />
          </Form.Item>
          <Form.Item
            name="result"
            label="维修结果"
            rules={[{ required: true, message: "请选择维修结果" }]}
            initialValue="Pass"
          >
            <Select>
              <Option value="Pass">维修完成，设备正常</Option>
              <Option value="NeedsFollowUp">临时处理，需后续跟进</Option>
              <Option value="Fail">无法修复，需更换部件</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                确认完成
              </Button>
              <Button onClick={() => setResolveModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </section>
  );
}
