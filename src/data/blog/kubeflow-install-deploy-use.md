---
author: mumong
pubDatetime: 2026-06-05T09:35:00+08:00
title: Kubeflow 安装部署与使用
description: 记录 Kubeflow 在 Kubernetes 集群中的安装部署、存储准备、Notebook、Pipeline、AutoML、多租户和模型服务化使用流程。
tags:
  - cloud-native
  - kubeflow
  - infra
  - notes
featured: false
lang: zh
---
<p class="doc-lead">记录 Kubeflow 在 Kubernetes 集群中的安装部署、存储准备、Notebook、Pipeline、AutoML、多租户和模型服务化使用流程。</p>

<p class="doc-note">本文由内部 DOCX 技术文档整理而来，已移除目录前的模板页与前置信息；正文内容、截图与操作步骤按博客阅读方式重新排版。</p>

<p>Kubeflow 是一个用于在 Kubernetes 上部署、管理和扩展机器学习（ML）工作流的开源平台。它的设计目标是简化 ML 项目在生产环境中的部署和操作，通过本文将介绍如何安装部署使用kubeflow</p>

<p>本文档适用于在一个初始化的k8s集群中部署使用kubeflow</p>

<div class="doc-table-wrap">
<table>
<tr><th>术语、缩略语</th><th>解释</th></tr>
</table>
</div>

## 引用文件

<p>https://developer.aliyun.com/article/856853</p>

<p>https://github.com/kubeflow/manifests/tree/v1.8.1</p>

<p>https://developer.aliyun.com/article/784044</p>

<p>https://www.51cto.com/article/614445.html</p>

<p>https://www.cnblogs.com/muzinan110/p/18031944</p>

<p>https://www.cnblogs.com/tongai/p/17759117.html</p>

<p>https://www.wyx.cloudns.asia/blog/2022/01/28/kubeflow</p>

<p>https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/getting-started.html</p>

## 什么是kubeflow

<p>Kubeflow 是一个专为在 Kubernetes 上部署、管理和扩展机器学习（ML）工作流而设计的开源平台，旨在简化机器学习项目在生产环境中的部署和操作。基于Kubernetes的容器编排和资源管理功能。通过将机器学习工作流拆分为一系列的容器化任务，Kubeflow可以利用Kubernetes的自动扩展、容错和调度功能，确保机器学习任务的高效执行，Kubeflow 提供了一套完整的工具和服务，支持从数据准备、模型训练、调优到部署的整个机器学习生命周期。这种端到端的解决方案能够帮助数据科学家和工程师快速实现从开发到生产的转换。</p>

<p>Kubeflow是的机器学习工具包。Kubeflow是运行在K8S之上的一套技术栈，这套技术栈包含了很多组件，组件之间的关系比较松散，我们可以配合起来用，也可以单独用其中的一部分。下图是官网显示Kubeflow作为在上安排ML系统组件的平台：</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-001-984cacb932.png" alt="Kubeflow 安装部署与使用 图 1" loading="lazy" decoding="async" />
<figcaption>图 1</figcaption>
</figure>

<p>开发ML系统是一个反复的过程。我们需要评估ML工作流各个阶段的输出，并在必要时对模型和参数进行更改，以确保模型不断产生所需的结果。</p>

- 在实验阶段，我们将基于初始假设来开发模型，并反复测试和更新模型以产生所需的结果：

- 确定我们要ML系统解决的问题。

- 收集和分析训练ML模型所需的数据。

- 选择一个ML框架和算法，并为模型的初始版本编码。

- 试验数据并训练模型。

- 调整模型超参数以确保最有效的处理和最准确的结果。

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-002-0c5eee66e8.png" alt="Kubeflow 安装部署与使用 图 2" loading="lazy" decoding="async" />
<figcaption>图 2</figcaption>
</figure>

- 在生产阶段，我们将部署执行以下过程的系统：

- 将数据转换为训练系统所需的格式（为了确保我们的模型在训练和预测过程中行为始终一致，转换过程在实验阶段和生产阶段必须相同）。

- 训练ML模型。

- 服务模型以进行在线预测或以批处理模式运行。

- 监督模型的性能，并将结果输入到我们的程序中，以调整或重新训练模型。

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-003-611f623a88.png" alt="Kubeflow 安装部署与使用 图 3" loading="lazy" decoding="async" />
<figcaption>图 3</figcaption>
</figure>

<p>由此可以看出，Kubeflow的目标是基于K8S，构建一整套统一的机器学习平台，覆盖最主要的机器学习流程（数据-&gt;特征-&gt;建模-&gt;服务→监控），同时兼顾机器学习的实验探索阶段和正式的生产环境。</p>

<p>可以直接从Kubeflow中的Jupyter notebook创建诸如deployment，Tfjob，service，pod等资源。notebook中已预装了命令行工具，可以说也是非常简单了。 将Jupyter notebook绑定在Kubeflow中时，可以使用Fairing库使用TFJob提交训练作业。训练作业可以运行在单个节点，也可以分布在同一个集群上，但不能在notebook pod内部运行。通过Fairing库提交作业可以使数据科学家清楚地了解Docker容器化和pod分配等流程。总体而言，Kubeflow-hosted notebooks可以更好地与其他组件集成，同时提供notebook image的可扩展性。</p>

<p>Kubeflow的目的主要是为了简化在上运行机器学习任务的流程，最终希望能够实现一套完整可用的流水线, 来实现机器学习从数据到模型的一整套端到端的过程。 而pipeline是一个工作流平台，能够编译部署机器学习的工作流。所以从这个层面来说，pipeline能够成为Kubeflow的核心组件一点也不意外。 kubeflow/pipelines实现了一个工作流模型。所谓工作流，或者称之为流水线（pipeline），其中的每一个节点被称作组件（component）。组件处理真正的逻辑，比如预处理，数据清洗，模型训练等。每一个组件负责的功能不同，但有一个共同点，即组件都是以Docker镜像的方式被打包，以容器的方式被运行的。 下图显示了Kubeflow Pipelines UI中管道的运行时执行图：</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-004-e24f3de9ed.png" alt="Kubeflow 安装部署与使用 图 4" loading="lazy" decoding="async" />
<figcaption>图 4</figcaption>
</figure>

<p>流水线的定义可以分为两步，首先是定义组件，组件可以从镜像开始完全自定义。这里介绍一下自定义的方式：首先需要打包一个Docker镜像，这个镜像是组件的依赖，每一个组件的运行，就是一个Docker容器。其次需要为其定义一个python函数，描述组件的输入输出等信息，这一定义是为了能够让流水线理解组件在流水线中的结构，有几个输入节点，几个输出节点等。接下来组件的使用就与普通的组件并无二致了。 实现流水线的第二步，就是根据定义好的组件组成流水线，在流水线中，由输入输出关系会确定图上的边以及方向。在定义好流水线后，可以通过 python中实现好的流水线客户端提交到系统中运行。</p>

- Python SDK负责构造出流水线，并且根据流水线构造出 ScheduledWorkflow的YAML定义，随后将其作为参数传递给流水线系统的后端服务。

- 后端服务依赖关系存储数据库（如MySQL）和对象存储（如S3），处理所有流水线中的CRUD请求。

- 前端负责可视化整个流水线的过程，以及获取日志，发起新的运行等。

- DSL编译器将Pipeline的Python代码转换为静态配置（YAML）。

<p>Kubeflow提供了Katib组件，方便用户在Kubernetes集群上轻松执行超参优化。Katib的灵感来自Google的黑盒优化框架Vizier。它利用贝叶斯优化等先进的搜索算法来寻找最优的超参配置</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-005-92325a0be7.png" alt="Kubeflow 安装部署与使用 图 5" loading="lazy" decoding="async" />
<figcaption>图 5</figcaption>
</figure>

<p>通过在jupyter中或者直接编辑yaml文件来定义和创建experiment，通过设置期望的优化算法来实现对超参数的调优与最优化结果的解析。</p>

<p>整体来说kubeflow有以下组件构成</p>

- Kubeflow 中央控制面板为访问 Kubeflow 及其生态系统组件提供了一个经过验证的 Web 界面。作为一个集中式中心，它聚合了集群内各种工具和服务的用户界面，为管理机器学习平台提供了一个统一的接入点。

- Kubeflow 与 Jupyter Notebooks 集成，为数据探索、实验和模型开发提供了一个交互式环境。Notebooks 支持各种编程语言，包括 Python、R 和 Scala，允许用户以协作且可再现的方式创建和执行 ML 工作流。

- Kubeflow Pipelines 让用户能够以有向无环图（DAG）的形式定义和执行复杂的 ML 工作流。Kubeflow Pipelines 提供了一种方法，可编排并自动执行数据预处理、模型训练、评估和部署的端到端流程，从而促进了 ML 项目的可重现性、可扩展性和协作性。Kubeflow Pipelines SDK 是一组 Python 软件包，允许用户精确而高效地定义和执行机器学习工作流。

- Kubeflow Training Operator 为大规模训练机器学习模型提供了工具。这包括支持使用 TensorFlow、PyTorch 和 XGBoost 等框架进行分布式训练。用户可以利用 Kubernetes 的可扩展性和资源管理功能，跨机器集群高效地训练模型。

- Kubeflow Serving支持用户将经过训练的 ML 模型部署为可扩展的生产就绪型服务。它为使用 TensorFlow Serving、Seldon Core 等流行框架或自定义推理服务器部署模型提供了一致的界面。模型可在实时或批处理场景中部署，通过 HTTP 端点提供预测。

- Kubeflow Metadata 是一个集中式存储库，用于跟踪和管理与 ML 实验、运行和工件相关的元数据。它为整个工作流提供了一致的 ML 元数据视图，可在 ML 项目中实现可重现性、协作和治理。

<p>下面给出部署kubeflow的一些环境准备工作。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-006-0fb81bf4d0.png" alt="Kubeflow 安装部署与使用 图 6" loading="lazy" decoding="async" />
<figcaption>图 6</figcaption>
</figure>

<p>在部署使用kubeflow之前，我们需要有一个可以使用的k8s集群，在本示例中使用的k8s集群为1.26.8版本，对应kubeflow版本为1.8.1</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-007-10c9773a2c.png" alt="Kubeflow 安装部署与使用 图 7" loading="lazy" decoding="async" />
<figcaption>图 7</figcaption>
</figure>

## Nfs文件系统准备

<p>由于安装部署kubeflow的要求是需要有一个default的storage class所以现在给出如何安装部署使用nfs文件系统与nfs-subdir-external-provisioner。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-008-fd38f9b0c7.png" alt="Kubeflow 安装部署与使用 图 8" loading="lazy" decoding="async" />
<figcaption>图 8</figcaption>
</figure>

<p>在官方文档中，使用kubeflow mainfest安装的需求是有默认的storageclass,kustomize，与kubectl工具。</p>

<p>由于要使用默认的storage class因此部署使用nfs-subdir-external-provisioner。可以自动的创建和管理pv，pvc关系。因此介绍下对应的nfs，nfs插件的安装部署流程。</p>

### Nfs安装

<p>通过命令apt install -y nfs-kernel-server安装下载nfs服务所以集群节点中。</p>

<p>创建一个数据存储目录 mkdir -p /data/redis。</p>

<p>修改/etc/exports文件下的内容，添加新的配置目录</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-009-e790a7c10f.png" alt="Kubeflow 安装部署与使用 图 9" loading="lazy" decoding="async" />
<figcaption>图 9</figcaption>
</figure>

<p>/data/redis 192.168.0.0/24(rw,sync,no_all_squash,no_subtree_check,no_root_squash)</p>

<p>完成后重启nfs的服务，使其处于running状态。</p>

<pre class="doc-code"><code>systemctl restart nfs-kernel-server.service</code></pre>

### 部署NFS-Subdir-External-Provisioner

<p>NFS-Subdir-External-Provisioner是一个自动配置卷程序，它使用现有的和已配置的 NFS 服务器来支持通过持久卷声明动态配置 Kubernetes 持久卷。</p>

<p>在部署使用NFS-subdir服务前你需要一个有nfs服务的节点，并且知道对应的存储目录，在上述示例中他所对应的节点和目录为192.168.0.208,/data/redis</p>

#### 创建serviceaccount

<details class="doc-collapsible">
<summary>展开代码片段（29 行）</summary>
<pre class="doc-code"><code>apiVersion: v1
kind: ServiceAccount
metadata:
name: nfs-client-provisioner
namespace: default # 替换成你要部署的 Namespace
---
kind: ClusterRole
apiVersion: rbac.authorization.k8s.io/v1
metadata:
name: nfs-client-provisioner-runner
rules:
- apiGroups: [&quot;&quot;]
resources: [&quot;persistentvolumes&quot;]
verbs: [&quot;get&quot;, &quot;list&quot;, &quot;watch&quot;, &quot;create&quot;, &quot;delete&quot;]
- apiGroups: [&quot;&quot;]
resources: [&quot;persistentvolumeclaims&quot;]
verbs: [&quot;get&quot;, &quot;list&quot;, &quot;watch&quot;, &quot;update&quot;]
- apiGroups: [&quot;storage.k8s.io&quot;]
resources: [&quot;storageclasses&quot;]
verbs: [&quot;get&quot;, &quot;list&quot;, &quot;watch&quot;]
- apiGroups: [&quot;&quot;]
resources: [&quot;events&quot;]
verbs: [&quot;create&quot;, &quot;update&quot;, &quot;patch&quot;]
---
kind: ClusterRoleBinding
apiVersion: rbac.authorization.k8s.io/v1
metadata:
name: run-nfs-client-provisioner
subjects:</code></pre>
</details>

<p>- kind: ServiceAccount</p>

<pre class="doc-code"><code>name: nfs-client-provisioner
namespace: default
roleRef:
kind: ClusterRole
name: nfs-client-provisioner-runner</code></pre>

<p>apiGroup: rbac.authorization.k8s.io</p>

<details class="doc-collapsible">
<summary>展开代码片段（17 行）</summary>
<pre class="doc-code"><code>---
kind: Role
apiVersion: rbac.authorization.k8s.io/v1
metadata:
name: leader-locking-nfs-client-provisioner
namespace: default
rules:
- apiGroups: [&quot;&quot;]
resources: [&quot;endpoints&quot;]
verbs: [&quot;get&quot;, &quot;list&quot;, &quot;watch&quot;, &quot;create&quot;, &quot;update&quot;, &quot;patch&quot;]
---
kind: RoleBinding
apiVersion: rbac.authorization.k8s.io/v1
metadata:
name: leader-locking-nfs-client-provisioner
namespace: default
subjects:</code></pre>
</details>

<p>- kind: ServiceAccount</p>

<pre class="doc-code"><code>name: nfs-client-provisioner
namespace: default
roleRef:
kind: Role
name: leader-locking-nfs-client-provisioner</code></pre>

<p>apiGroup: rbac.authorization.k8s.io</p>

#### 部署 NFS-Subdir-External-Provisioner，根据实际情况修改配置参数

<pre class="doc-code"><code>apiVersion: apps/v1
kind: Deployment
metadata:
name: nfs-client-provisioner
labels:</code></pre>

<p>app: nfs-client-provisioner</p>

<pre class="doc-code"><code>spec:</code></pre>

<p>replicas: 1</p>

<p>strategy:</p>

<p>type: Recreate ## 设置升级策略为删除再创建(默认为滚动更新)</p>

<pre class="doc-code"><code>selector:
matchLabels:</code></pre>

<p>app: nfs-client-provisioner</p>

<pre class="doc-code"><code>template:
metadata:
labels:</code></pre>

<p>app: nfs-client-provisioner</p>

<details class="doc-collapsible">
<summary>展开代码片段（18 行）</summary>
<pre class="doc-code"><code>spec:
serviceAccountName: nfs-client-provisioner
containers:
- name: nfs-client-provisioner
#image: gcr.io/k8s-staging-sig-storage/nfs-subdir-external-provisioner:v4.0.0
image: registry.cn-beijing.aliyuncs.com/xngczl/nfs-subdir-external-provisione:v4.0.0
volumeMounts:
- name: nfs-client-root
mountPath: /persistentvolumes
env:
- name: PROVISIONER_NAME ## Provisioner的名称,以后设置的storageclass要和这个保持一致
value: nfs-client
- name: NFS_SERVER ## NFS服务器地址,需和valumes参数中配置的保持一致
value: 192.168.0.208
- name: NFS_PATH ## NFS服务器数据存储目录,需和valumes参数中配置的保持一致
value: /data/redis
volumes:
- name: nfs-client-root</code></pre>
</details>

<p>nfs:</p>

<pre class="doc-code"><code>server: 192.168.0.208 ## NFS服务器地址
path: /data/redis ## NFS服务器数据存储目录</code></pre>

#### 创建 NFS StorageClass

<pre class="doc-code"><code>apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
name: nfs-storage
annotations:</code></pre>

<p>storageclass.kubernetes.io/is-default-class: &quot;true&quot; ## 是否设置为默认的storageclass</p>

<p>provisioner: nfs-client ## 动态卷分配者名称，必须和上面创建的&quot;provisioner&quot;变量中设置的Name一致</p>

<p>parameters:</p>

<p>archiveOnDelete: &quot;true&quot; ## 设置为&quot;false&quot;时删除PVC不会保留数据,&quot;true&quot;则保留数据</p>

<p>之后应用上述的三个文件，等待拉取镜像并且部署使用</p>

<p>执行命令sudo chmod 777 /data/redis/ 为nfs存储的目录设置权限。</p>

## 安装kubeflow

<p>在官方gitbub仓库的kubeflow manifest项目中下载对应的二进制文件安装包skustomize_v5.0.3_linux_amd64.tar.gz，解压到/usr/local/bin目录下。</p>

<pre class="doc-code"><code>sudo tar -xzf kustomize_v5.0.3_linux_amd64.tar.gz -C /usr/local/bin</code></pre>

<p>下载官方kubeflow maiinfest项目包mainfests-1.8.1.tar.gz</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-010-779fd60ad2.png" alt="Kubeflow 安装部署与使用 图 10" loading="lazy" decoding="async" />
<figcaption>图 10</figcaption>
</figure>

### 修改默认存储sc

<p>修改yaml，下面每个文件里面添加 storageClassName: nfs-storage，在mainfests-1.8.1目录下的下面四个文件</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-011-769baa7a8f.png" alt="Kubeflow 安装部署与使用 图 11" loading="lazy" decoding="async" />
<figcaption>图 11</figcaption>
</figure>

<p>apps/katib/upstream/components/mysql/pvc.yaml</p>

<p>common/oidc-client/oidc-authservice/base/pvc.yaml</p>

<p>apps/pipeline/upstream/third-party/minio/base/minio-pvc.yaml</p>

<p>apps/pipeline/upstream/third-party/mysql/base/mysql-pv-claim.yaml</p>

### 修改镜像拉取策略

<p>由于部分组件的镜像拉取策略为Always，所以修改他们为IfNotPresent，在当前目录下执行命令。find ./ -type f -exec grep -l &quot;imagePullPolicy: Always&quot; {} \;</p>

<p>查找到所有关于imagePullPolicy为Always的文件。在这一步可以不修改，在后续部署pod的过程中如果有pod所在节点存在镜像但是还是无法拉取镜像并且运行的话，就修改对应服务的镜像拉取策略。一键执行命令如下：可以全部替换</p>

<details class="doc-collapsible">
<summary>展开代码片段（20 行）</summary>
<pre class="doc-code"><code>find ./ -type f -exec sed -i &#x27;s/imagePullPolicy: Always/imagePullPolicy: IfNotPresent/g&#x27; {} \;
root@master:~/huhu/kubeflow/manifests-1.8.1# find ./ -type f -exec grep -l &quot;imagePullPolicy: Always&quot; {} \;
./docs/KustomizeBestPractices.md
./contrib/kserve/models-web-app/base/deployment.yaml
./contrib/kserve/kserve/kserve.yaml
./contrib/kserve/kserve/kserve_kubeflow.yaml
./apps/kfp-tekton/upstream/third-party/tekton-custom-task/driver-controller/500-controller.yaml
./apps/kfp-tekton/upstream/third-party/kfp-csi-s3/csi-s3-deployment.yaml
./apps/kfp-tekton/upstream/v1/third-party/kfp-csi-s3/csi-s3-deployment.yaml
./apps/kfp-tekton/upstream/v1/base/cache-deployer/cache-deployer-deployment.yaml
./apps/kfp-tekton/upstream/v1/base/cache/cache-deployment.yaml
./apps/kfp-tekton/upstream/v1/base/pipeline/ml-pipeline-apiserver-deployment.yaml
./apps/kfp-tekton/upstream/v1/base/pipeline/ml-pipeline-viewer-crd-deployment.yaml
./apps/kfp-tekton/upstream/base/cache-deployer/cache-deployer-deployment.yaml
./apps/kfp-tekton/upstream/base/cache/cache-deployment.yaml
./apps/kfp-tekton/upstream/base/pipeline/ml-pipeline-viewer-crd-deployment.yaml
./apps/pipeline/upstream/base/cache-deployer/cache-deployer-deployment.yaml
./apps/pipeline/upstream/base/cache/cache-deployment.yaml
./apps/pipeline/upstream/base/pipeline/ml-pipeline-viewer-crd-deployment.yaml
./common/oidc-client/oidc-authservice/base/statefulset.yaml</code></pre>
</details>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-012-47bb3fb88d.png" alt="Kubeflow 安装部署与使用 图 12" loading="lazy" decoding="async" />
<figcaption>图 12</figcaption>
</figure>

### 修改APP_SECURE_COOKIES

<p>修改对应配置文件将APP_SECURE_COOKIES的值设置为false表示不使用加密cookies交互。一键执行命令如下：可以全部替换find ./ -type f -exec sed -i &#x27;/SECURE_COOKIES/s/=true/=false/g&#x27; {} \;</p>

<pre class="doc-code"><code>Vim ./apps/jupyter/jupyter-web-app/upstream/base/params.env</code></pre>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-013-9552da91c7.png" alt="Kubeflow 安装部署与使用 图 13" loading="lazy" decoding="async" />
<figcaption>图 13</figcaption>
</figure>

<p>将其修改为false，否则部署起来后无法通过dashbord访问kubeflow。</p>

<p>同样可以执行find ./ -type f -exec grep -l &quot;APP_SECURE_COOKIES&quot; {} \;命令来查看是否还有其他需要修改的APP_SECURE_COOKIES=false的配置，在我的部署过程中目前看来只需要修改jwp的即可。</p>

<pre class="doc-code"><code>root@master:~/huhu/kubeflow/manifests-1.8.1# find ./ -type f -exec grep -l &quot;APP_SECURE_COOKIES&quot; {} \;
./README.md
./apps/jupyter/jupyter-web-app/upstream/base/deployment.yaml
./apps/jupyter/jupyter-web-app/upstream/base/kustomization.yaml
./apps/jupyter/jupyter-web-app/upstream/base/params.env
./apps/volumes-web-app/upstream/base/deployment.yaml
./apps/volumes-web-app/upstream/base/kustomization.yaml
./apps/volumes-web-app/upstream/base/params.env
./apps/tensorboard/tensorboards-web-app/upstream/base/deployment.yaml
./apps/tensorboard/tensorboards-web-app/upstream/base/kustomization.yaml
./apps/tensorboard/tensorboards-web-app/upstream/base/params.env</code></pre>

### 部署kubeflow

<p>在修改完上述对应的配置后，在mainfest目录下执行命令如下可以自动的部署kubeflow，由于它所依赖的组件过多，因此安装过程中大概率会出现问题，上述的配置应该能解决大部分遇到的问题，但是如果遇到安装失败，pod无法正常Running请自行排查解决。</p>

<p>执行命令</p>

<pre class="doc-code"><code>while ! kustomize build example | kubectl apply -f -; do echo &quot;Retrying to apply resources&quot;; sleep 10; done</code></pre>

<p>等待pod全部running，期间会出现错误，逐步排查解决对应的pod问题，大多都是镜像无法拉取，可以手动拉取并且分发上传到对应节点上。同时看需求修改对应deployment，statusfulset的镜像拉取策略为IfNotPresent，就可以修复异常pod。</p>

### 镜像拉取失败

<p>由于国内使用网络环境的问题，在拉取大部分的镜像的时候可能都会出现失败的情况，因此需要自行解决镜像拉取的问题，如可以使用代理的方式手动下载所需的镜像。下面给出一个可以使用的脚本用于将master节点所缺少的镜像同步下载分发到不同节点。</p>

<p>前提是需要sshpass工具。并且节点配置了代理。该工具通过查看所有pod不是running状态并且所需的镜像名字，通过脚本的方式对所需镜像进行下载和打包转发到其他node节点。在脚本中需要配置workernode和用户登录的账户密码。</p>

<p>但是由于脚本的不成熟性，对于某些镜像可能还需要手动下载并上传到worker节点使用。</p>

<p>#!/bin/bash</p>

<pre class="doc-code"><code># 定义工作节点IP
WORKER_NODES=(&quot;&quot;)
USER=&quot;root&quot;
PASS=&quot;huhu&quot;</code></pre>

<pre class="doc-code"><code># 检查sshpass是否安装
if ! command -v sshpass &amp;&gt; /dev/null
then</code></pre>

<p>echo &quot;sshpass could not be found. Please install it first.&quot;</p>

<p>exit 1</p>

<p>fi</p>

<pre class="doc-code"><code># 显示进度条函数
show_progress() {
local duration=$1
local sleep_interval=0.1
local progress=0
local bar_size=40
while [ $progress -lt 100 ]; do
local num_bars=$((progress * bar_size / 100))
printf &quot;\r[%-${bar_size}s] %d%%&quot; $(printf &quot;#%.0s&quot; $(seq 1 $num_bars)) $progress
progress=$((progress + 1))</code></pre>

<p>sleep $sleep_interval</p>

<p>done</p>

<p>echo</p>

<pre class="doc-code"><code>}</code></pre>

<pre class="doc-code"><code># 补全镜像路径函数
get_full_image_path() {
local image=$1
# 如果包含 / 或 .io，直接返回
if [[ &quot;$image&quot; == *&quot;/&quot;* || &quot;$image&quot; == *&quot;.io&quot;* ]]; then</code></pre>

<p>echo &quot;$image&quot;</p>

<pre class="doc-code"><code>else</code></pre>

<p>echo &quot;docker.io/library/$image&quot;</p>

<p>fi</p>

<pre class="doc-code"><code># 处理 kserve/models-web-app 这种情况
if [[ &quot;$image&quot; != *&quot;.io&quot;* &amp;&amp; &quot;$image&quot; != *&quot;/&quot;* ]]; then</code></pre>

<p>echo &quot;docker.io/$image&quot;</p>

<p>fi</p>

<pre class="doc-code"><code>}</code></pre>

<pre class="doc-code"><code>echo &quot;===============&quot;</code></pre>

<p>echo &quot;检查需要下载的镜像&quot;</p>

<pre class="doc-code"><code>echo &quot;===============&quot;</code></pre>

<p>declare -A all_images</p>

<pre class="doc-code"><code># 获取异常状态的容器镜像
get_problem_images() {
local namespace=$1
local pod_name=$2</code></pre>

<pre class="doc-code"><code># 获取所有容器的镜像（包括init容器和普通容器）</code></pre>

<p>local all_container_images=$(kubectl -n $namespace get pod $pod_name -o jsonpath=&#x27;{range .spec.initContainers[*]}{.image}{&quot;\n&quot;}{end}{range .spec.containers[*]}{.image}{&quot;\n&quot;}{end}&#x27;)</p>

<p>echo &quot;$all_container_images&quot;</p>

<pre class="doc-code"><code>}</code></pre>

<pre class="doc-code"><code># 获取不完全ready的pods
while IFS= read -r line; do
if [[ -n &quot;$line&quot; ]]; then
namespace=$(echo &quot;$line&quot; | awk &#x27;{print $1}&#x27;)
pod_name=$(echo &quot;$line&quot; | awk &#x27;{print $2}&#x27;)
status=$(echo &quot;$line&quot; | awk &#x27;{print $4}&#x27;)</code></pre>

<pre class="doc-code"><code># 检查各种异常状态
if [[ &quot;$status&quot; == &quot;ImagePullBackOff&quot; ||
&quot;$status&quot; == &quot;ErrImagePull&quot; ||
&quot;$status&quot; == &quot;CreateContainerError&quot; ||
&quot;$status&quot; == &quot;CrashLoopBackOff&quot; ||
&quot;$status&quot; == &quot;Error&quot; ||
&quot;$status&quot; == &quot;ContainerCreating&quot; ]]; then</code></pre>

<p>echo &quot;检查异常状态的Pod: $namespace/$pod_name (Status: $status)&quot;</p>

<pre class="doc-code"><code>while IFS= read -r image; do
if [[ -n &quot;$image&quot; ]]; then
if [[ &quot;$image&quot; != *:* ]]; then
image=&quot;${image}:latest&quot;
fi</code></pre>

<pre class="doc-code"><code>full_image_path=$(get_full_image_path &quot;$image&quot;)</code></pre>

<pre class="doc-code"><code>if [[ &quot;$full_image_path&quot; != *&quot;.io&quot;* &amp;&amp; &quot;$full_image_path&quot; != &quot;docker.io&quot;* ]]; then
full_image_path=&quot;docker.io/$full_image_path&quot;
fi</code></pre>

<pre class="doc-code"><code>all_images[&quot;$full_image_path&quot;]=1</code></pre>

<p>echo &quot;发现问题镜像: $full_image_path&quot;</p>

<p>fi</p>

<pre class="doc-code"><code>done &lt; &lt;(get_problem_images &quot;$namespace&quot; &quot;$pod_name&quot;)
fi
fi
done &lt; &lt;(kubectl get pods -A | grep -v &quot;Running\|Completed\|NAMESPACE&quot;)</code></pre>

<pre class="doc-code"><code>corrected_images=&quot;${!all_images[@]}&quot;</code></pre>

<pre class="doc-code"><code>if [ -z &quot;$corrected_images&quot; ]; then</code></pre>

<p>echo &quot;没有找到需要下载的镜像。&quot;</p>

<p>exit 0</p>

<p>fi</p>

<p>echo &quot;列出所需的镜像：&quot;</p>

<pre class="doc-code"><code>for image in $corrected_images; do</code></pre>

<p>echo &quot;- $image&quot;</p>

<p>done</p>

<p>echo</p>

<pre class="doc-code"><code>echo &quot;===============&quot;</code></pre>

<p>echo &quot;下载所需镜像&quot;</p>

<pre class="doc-code"><code>echo &quot;===============&quot;</code></pre>

<pre class="doc-code"><code>for image in $corrected_images; do
safe_filename=$(echo &quot;$image&quot; | sed &#x27;s/[\/:]/-/g&#x27;).tar</code></pre>

<pre class="doc-code"><code>if [ -f &quot;/tmp/$safe_filename&quot; ]; then</code></pre>

<p>echo &quot;跳过下载镜像 $image, 因为它已经存在于/tmp目录中&quot;</p>

<p>continue</p>

<p>fi</p>

<p>echo &quot;正在拉取镜像 $image&quot;</p>

<pre class="doc-code"><code>if ctr -n k8s.io i pull &quot;$image&quot;; then
ctr -n k8s.io i export &quot;/tmp/$safe_filename&quot; &quot;$image&quot;</code></pre>

<p>show_progress 2</p>

<pre class="doc-code"><code>else</code></pre>

<p>echo &quot;拉取镜像 $image 失败，尝试替代镜像源...&quot;</p>

<pre class="doc-code"><code># 尝试 docker.io 镜像
alternative_image=&quot;docker.io/${image}&quot;</code></pre>

<p>echo &quot;尝试拉取: $alternative_image&quot;</p>

<pre class="doc-code"><code>if ctr -n k8s.io i pull &quot;$alternative_image&quot;; then
ctr -n k8s.io i export &quot;/tmp/$safe_filename&quot; &quot;$alternative_image&quot;</code></pre>

<p>show_progress 2</p>

<pre class="doc-code"><code>else
# 尝试 gcr.io 镜像
alternative_image=&quot;gcr.io/${image#*/}&quot;</code></pre>

<p>echo &quot;尝试拉取: $alternative_image&quot;</p>

<pre class="doc-code"><code>if ctr -n k8s.io i pull &quot;$alternative_image&quot;; then
ctr -n k8s.io i export &quot;/tmp/$safe_filename&quot; &quot;$alternative_image&quot;</code></pre>

<p>show_progress 2</p>

<p>fi</p>

<p>fi</p>

<p>fi</p>

<p>done</p>

<pre class="doc-code"><code>for i in &quot;${!WORKER_NODES[@]}&quot;; do
worker=${WORKER_NODES[$i]}
node_num=$((i+1))</code></pre>

<pre class="doc-code"><code>echo &quot;===========&quot;
echo &quot;传输到 node${node_num} (${worker})&quot;
echo &quot;===========&quot;</code></pre>

<pre class="doc-code"><code>for image in $corrected_images; do
safe_filename=$(echo &quot;$image&quot; | sed &#x27;s/[\/:]/-/g&#x27;).tar</code></pre>

<pre class="doc-code"><code>if [ -f &quot;/tmp/$safe_filename&quot; ]; then
sshpass -p ${PASS} scp -o StrictHostKeyChecking=no &quot;/tmp/$safe_filename&quot; &quot;${USER}@${worker}:/tmp/&quot;
sshpass -p ${PASS} ssh -o StrictHostKeyChecking=no ${USER}@${worker} &quot;ctr -n k8s.io i import &#x27;/tmp/$safe_filename&#x27; &amp;&amp; rm &#x27;/tmp/$safe_filename&#x27;&quot;
fi
done
done</code></pre>

<pre class="doc-code"><code>echo &quot;===========&quot;</code></pre>

<p>echo &quot;清理临时文件&quot;</p>

<pre class="doc-code"><code>echo &quot;===========&quot;
for image in $corrected_images; do
safe_filename=$(echo &quot;$image&quot; | sed &#x27;s/[\/:]/-/g&#x27;).tar</code></pre>

<p>rm &quot;/tmp/$safe_filename&quot;</p>

<p>echo &quot;已删除 /tmp/$safe_filename&quot;</p>

<p>done</p>

### 修改svc为nodeport模式

<p>由于部署起来的svc全都是cluser ip的类型所以无法直接被外部访问，因此需要手动修改istio-ingressgateway的svc为nodeport类型</p>

<p>k edit svc -n istio-system istio-ingressgateway</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-014-18d2476be3.png" alt="Kubeflow 安装部署与使用 图 14" loading="lazy" decoding="async" />
<figcaption>图 14</figcaption>
</figure>

<p>之后查看nodeport对应的端口，通过IP：端口的方式可以在页面端访问kubeflow</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-015-982c6a19f4.png" alt="Kubeflow 安装部署与使用 图 15" loading="lazy" decoding="async" />
<figcaption>图 15</figcaption>
</figure>

<p>访问kubeflow 对应的IP+30981 手动修改后会随机的分配一个端口</p>

<p>默认的登录账户密码为</p>

<p>user@example.com</p>

<p>12341234</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-016-50edaf874a.png" alt="Kubeflow 安装部署与使用 图 16" loading="lazy" decoding="async" />
<figcaption>图 16</figcaption>
</figure>

## 使用kubeflow

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-017-92f967320d.png" alt="Kubeflow 安装部署与使用 图 17" loading="lazy" decoding="async" />
<figcaption>图 17</figcaption>
</figure>

<p>这里按照模块介绍下 Kubeflow 的几个核心组件。</p>

- Notebook Servers，作为一个管理线上交互实验的记录工具，可以帮助算法人员快速完成算法实验，同时notebook server 提供了统一的文档管理能力。

- AutoML，提供自动化的服务，对特征处理、特征选择、模型选择、模型参数的配置、模型训练和评估等方面，实现了全自动建模，降低算法人员手动实验次数。

- Pipeline，提供一个算法流水线的工程化工具，将算法各流程模块以拓扑图的形式组合起来，同时结合 argo 可以实现 MLOps。

- Serverless，将模型直接发布成一个对外的服务，缩短从实验到生产的路径。

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-018-4ee6f50fd6.png" alt="Kubeflow 安装部署与使用 图 18" loading="lazy" decoding="async" />
<figcaption>图 18</figcaption>
</figure>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-019-b81155b4b1.png" alt="Kubeflow 安装部署与使用 图 19" loading="lazy" decoding="async" />
<figcaption>图 19</figcaption>
</figure>

<p>使用的过程中确保pod的服务都是running 的状态，由于kubeflow安装有很多个组件，因此可以根据自己的需求添加其他不同的组件，在官方github项目中有的对应的project的安装部署方式。</p>

<p>在部署使用一个服务后，kubeflow会自动的在kubeflow-user-example-com命名空间下创建任务pod如nfs-test-0.</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-020-70355919d7.png" alt="Kubeflow 安装部署与使用 图 20" loading="lazy" decoding="async" />
<figcaption>图 20</figcaption>
</figure>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-021-b2a5cad0c9.png" alt="Kubeflow 安装部署与使用 图 21" loading="lazy" decoding="async" />
<figcaption>图 21</figcaption>
</figure>

<p>在他的内部可以正常使用功能，如示例中使用python运行了简单的代码和功能。</p>

### 模型开发-Notebooks

<p>Kubeflow Notebooks 是 Kubeflow 平台中一个关键的组件，它为数据科学家和机器学习工程师提供了在 Kubernetes 上运行 Jupyter Notebooks 的能力。这一功能的出现极大地简化了在云环境中管理和使用 Jupyter Notebook 的复杂性。通过 Kubeflow Notebooks，用户能够在 Kubernetes 集群中轻松创建和管理多个 Jupyter Notebook 实例。这些实例可以针对特定用户进行资源配置，如 CPU、内存和 GPU，以确保在多用户环境中能够实现高效的资源隔离和使用。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-022-7f4ab99163.png" alt="Kubeflow 安装部署与使用 图 22" loading="lazy" decoding="async" />
<figcaption>图 22</figcaption>
</figure>

<p>通过notebook的模块新建新的task</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-023-0751ec99fa.png" alt="Kubeflow 安装部署与使用 图 23" loading="lazy" decoding="async" />
<figcaption>图 23</figcaption>
</figure>

<p>在配置页面可以设置名你在，对应的cpu，gpu的调配，创建好之后会出现对应的pod。关于gpu的使用可以参考官方文档的介绍https://v1-8-branch.kubeflow.org/docs/components/notebooks/quickstart-guide/</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-024-e46e871472.png" alt="Kubeflow 安装部署与使用 图 24" loading="lazy" decoding="async" />
<figcaption>图 24</figcaption>
</figure>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-025-9e03802ba1.png" alt="Kubeflow 安装部署与使用 图 25" loading="lazy" decoding="async" />
<figcaption>图 25</figcaption>
</figure>

<p>点击connect链接到对应的pod中，在这一步会遇到镜像拉取失败的问题，需要手动拉取镜像到指定节点等待pod运行起来。</p>

<pre class="doc-code"><code>ctr -n k8s.io i pull xxx</code></pre>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-026-db03717166.png" alt="Kubeflow 安装部署与使用 图 26" loading="lazy" decoding="async" />
<figcaption>图 26</figcaption>
</figure>

<p>JupyterLab 提供了一个高度集成的工作环境，支持各种工具和文件类型，从而帮助用户执行从数据科学到软件开发的各种任务。其中，Jupyter Notebook 是该平台的核心功能之一，允许用户创建包含可执行代码、富文本、图表以及其他动态元素的文档。这些笔记本支持多种编程语言，并广泛应用于数据分析、数学建模和统计可视化等领域。</p>

<p>除了笔记本，JupyterLab 还包括一个交互式控制台，用于快速执行代码段，非常适合进行临时实验或调试。此外，它还提供了一个集成的终端，使用户能够直接访问操作系统的命令行功能，进行文件管理或系统配置等操作。这一功能尤其对那些需要直接与底层系统交互的用户来说非常有用。</p>

<p>对于需要编辑纯文本或脚本的用户，JupyterLab 提供了文本文件编辑器和专门的 Python 文件编辑器，这使得用户能够在同一环境中开发软件或编写代码。Markdown 文件编辑器则允许用户创建和编辑轻量级的标记文档，非常适合编写具有丰富格式的文档和报告。此外，&quot;Show Contextual Help&quot; 工具能够在侧边栏显示活动代码的相关文档，帮助用户快速理解正在使用的代码库或API的细节。</p>

#### 模型训练

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-027-1067c9399f.png" alt="Kubeflow 安装部署与使用 图 27" loading="lazy" decoding="async" />
<figcaption>图 27</figcaption>
</figure>

<p>在创建notebook的时候可以进行镜像的选择，在这里我们选择带有tensorflow的镜像，就可以直接在里面使用对应的框架。同时还有不同的如pytorch-cuda镜像等提供。创建好后通过如下的示例来跑一个简单的训练代码。</p>

<pre class="doc-code"><code>import numpy as np
import tensorflow as tf
from tensorflow.keras.datasets import mnist
from tensorflow.keras.utils import to_categorical
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Flatten, Dropout, Conv2D, MaxPooling2D</code></pre>

<pre class="doc-code"><code># 加载MNIST数据集
(train_images, train_labels), (test_images, test_labels) = mnist.load_data()</code></pre>

<pre class="doc-code"><code># 预处理数据：调整形状并归一化
train_images = train_images.reshape(-1, 28, 28, 1).astype(&#x27;float32&#x27;) / 255.0
test_images = test_images.reshape(-1, 28, 28, 1).astype(&#x27;float32&#x27;) / 255.0</code></pre>

<pre class="doc-code"><code># 将标签转换为 one-hot 编码
train_labels = to_categorical(train_labels, 10)
test_labels = to_categorical(test_labels, 10)</code></pre>

<pre class="doc-code"><code># 构建模型
model = Sequential([
Conv2D(32, kernel_size=(3, 3), activation=&#x27;relu&#x27;, input_shape=(28, 28, 1)),
MaxPooling2D(pool_size=(2, 2)),
Conv2D(64, kernel_size=(3, 3), activation=&#x27;relu&#x27;),
MaxPooling2D(pool_size=(2, 2)),
Flatten(),
Dense(128, activation=&#x27;relu&#x27;),
Dropout(0.5),
Dense(10, activation=&#x27;softmax&#x27;)
])</code></pre>

<pre class="doc-code"><code># 编译模型
model.compile(optimizer=&#x27;adam&#x27;,
loss=&#x27;categorical_crossentropy&#x27;,
metrics=[&#x27;accuracy&#x27;])</code></pre>

<pre class="doc-code"><code># 训练模型
model.fit(train_images, train_labels, epochs=10, batch_size=64, validation_data=(test_images, test_labels))</code></pre>

<pre class="doc-code"><code># 评估模型
test_loss, test_accuracy = model.evaluate(test_images, test_labels, verbose=0)
print(f&quot;Test accuracy: {test_accuracy:.4f}&quot;)</code></pre>

<pre class="doc-code"><code># 保存模型
model.save(&#x27;mnist_cnn_model.keras&#x27;)
print(&quot;模型保存成功&quot;)</code></pre>

<p>在jupyter中运行可以得到对应的结果，这样我们就完成一个简单的模型训练效果。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-028-5a1fb0ae24.png" alt="Kubeflow 安装部署与使用 图 28" loading="lazy" decoding="async" />
<figcaption>图 28</figcaption>
</figure>

<p>训练完成后可以同时的使用训练后的模型来进行预测。Model.save（）方式保存模型。在新的jupyter文件中通过import模型来导入。使用自己手写的图片来进行结果的预测。</p>

<pre class="doc-code"><code>import numpy as np
import tensorflow as tf
from PIL import Image, ImageOps, ImageEnhance, ImageFilter
import matplotlib.pyplot as plt</code></pre>

<pre class="doc-code"><code># 加载保存的模型
loaded_model = tf.keras.models.load_model(&#x27;mnist_cnn_model.keras&#x27;)</code></pre>

<pre class="doc-code"><code># 定义你自己的图片文件名列表
image_files = [&#x27;9.jpg&#x27;, &#x27;7.jpg&#x27;,&#x27;3.jpg&#x27;, &#x27;third.jpg&#x27;]</code></pre>

<pre class="doc-code"><code>def preprocess_image(img):
# 反转颜色：白底黑字 -&gt; 黑底白字
img = ImageOps.invert(img)</code></pre>

<pre class="doc-code"><code># 转换为灰度图像
img = img.convert(&#x27;L&#x27;)</code></pre>

<pre class="doc-code"><code># 自动对比度增强
img = ImageOps.autocontrast(img)</code></pre>

<pre class="doc-code"><code># 应用二值化
img = img.point(lambda p: 255 if p &gt; 128 else 0)</code></pre>

<pre class="doc-code"><code># 使用 ImageFilter 模拟膨胀效果（类似于最大滤波）
img = img.filter(ImageFilter.MaxFilter(3))</code></pre>

<pre class="doc-code"><code># 使用 ImageFilter 模糊处理
img = img.filter(ImageFilter.GaussianBlur(1))</code></pre>

<pre class="doc-code"><code># 再次膨胀处理
img = img.filter(ImageFilter.MaxFilter(3))</code></pre>

<pre class="doc-code"><code># 再次进行对比度增强
img = ImageEnhance.Contrast(img).enhance(2.0)</code></pre>

<pre class="doc-code"><code># 锐化处理
img = img.filter(ImageFilter.SHARPEN)</code></pre>

<pre class="doc-code"><code># 裁剪数字的边缘并居中
img = img.crop(img.getbbox()) # 裁剪非空白区域
img = img.resize((20, 20), Image.Resampling.LANCZOS) # 调整图像大小，保持最大信息
background = Image.new(&#x27;L&#x27;, (28, 28), 0) # 创建黑色背景
offset = ((28 - img.size[0]) // 2, (28 - img.size[1]) // 2)
background.paste(img, offset) # 将图像粘贴到背景上使其居中</code></pre>

<pre class="doc-code"><code>return background</code></pre>

<pre class="doc-code"><code># 创建一个图形，包含4行2列的子图
fig, axs = plt.subplots(4, 2, figsize=(10, 20))</code></pre>

<pre class="doc-code"><code>for i, file in enumerate(image_files):
# 加载图像
img = Image.open(file)</code></pre>

<pre class="doc-code"><code># 对图像进行预处理
processed_img = preprocess_image(img)</code></pre>

<pre class="doc-code"><code># 将图像转换为数组并进行标准化，确保形状为 (28, 28, 1)
img_array = np.array(processed_img).reshape(1, 28, 28, 1).astype(&#x27;float32&#x27;) / 255.0</code></pre>

<pre class="doc-code"><code># 进行预测
predictions = loaded_model.predict(img_array)</code></pre>

<pre class="doc-code"><code># 获取预测结果
predicted_digit = np.argmax(predictions[0])</code></pre>

<pre class="doc-code"><code># 显示原始图片
axs[i, 0].imshow(img, cmap=&#x27;gray&#x27;)
axs[i, 0].set_title(f&#x27;原始图片: {file}&#x27;)
axs[i, 0].axis(&#x27;off&#x27;)</code></pre>

<pre class="doc-code"><code># 显示处理后的图片
axs[i, 1].imshow(processed_img, cmap=&#x27;gray&#x27;)
axs[i, 1].set_title(f&#x27;预测结果: {predicted_digit}&#x27;)
axs[i, 1].axis(&#x27;off&#x27;)</code></pre>

<pre class="doc-code"><code>print(f&quot;{file} 预测的数字是: {predicted_digit}&quot;)</code></pre>

<pre class="doc-code"><code>plt.tight_layout()
plt.show()</code></pre>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-029-57b27b14c4.png" alt="Kubeflow 安装部署与使用 图 29" loading="lazy" decoding="async" />
<figcaption>图 29</figcaption>
</figure>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-030-50de1c29af.png" alt="Kubeflow 安装部署与使用 图 30" loading="lazy" decoding="async" />
<figcaption>图 30</figcaption>
</figure>

<p>不过由于模型比较小，目前看起来预测的准确率不太行，后续可以继续优化使用更好的模型和训练数据。</p>

<p>同时也可以使用mnist里面的图片进行预测，这样结果的准确率就会高很多。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-031-5209078f20.png" alt="Kubeflow 安装部署与使用 图 31" loading="lazy" decoding="async" />
<figcaption>图 31</figcaption>
</figure>

#### GPU训练

<p>使用gpu镜像会要求我们的集群中存在GPU资源如下所示</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-032-226ee7d280.png" alt="Kubeflow 安装部署与使用 图 32" loading="lazy" decoding="async" />
<figcaption>图 32</figcaption>
</figure>

<p>当我们选中gpu镜像，想要添加gpu使会提示集群中不存在gpu，所以需要在某个节点插上物理gpu然后再集群中添加operator来使用gpu资源</p>

<p>下面给出安装nvidia-gpu operator的方法：</p>

<p>参考官方安装nvidia-operator链接</p>

<p>下载准备helm3</p>

<pre class="doc-code"><code>curl -fsSL -o get_helm.sh https://raw.githubusercontent.com/helm/helm/master/scripts/get-helm-3 \
&amp;&amp; chmod 700 get_helm.sh \
&amp;&amp; ./get_helm.sh</code></pre>

<p>确保NFD模式是关闭的，如果有开启的那么手动关闭它</p>

<pre class="doc-code"><code>kubectl get nodes -o json | jq &#x27;.items[].metadata.labels | keys | any(startswith(&quot;feature.node.kubernetes.io&quot;))&#x27;</code></pre>

<p>添加helm仓库</p>

<pre class="doc-code"><code>helm repo add nvidia https://helm.ngc.nvidia.com/nvidia \
&amp;&amp; helm repo update</code></pre>

<p>部署gpu-operator</p>

<pre class="doc-code"><code>helm install --wait --generate-name \
-n gpu-operator --create-namespace \
nvidia/gpu-operator \
--set driver.version=535</code></pre>

<p>其中需要注意的是对应的驱动版本我用的是A800因此他是535.根据自己的nvidia-gpu型号确定自己的驱动版本。</p>

<p>上面的流程执行完成后说明operator已经安装完成。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-033-48cecfcba1.png" alt="Kubeflow 安装部署与使用 图 33" loading="lazy" decoding="async" />
<figcaption>图 33</figcaption>
</figure>

<p>拥有gpu的node就会出现新的可调度资源nvidia.com/gpu</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-034-55d7037b52.png" alt="Kubeflow 安装部署与使用 图 34" loading="lazy" decoding="async" />
<figcaption>图 34</figcaption>
</figure>

<p>打开kubelfow开始使用gpu训练任务。需要再这个页面指定含有cuda的镜像，并且在gpu配置中选择集群中可用的gpu nvidia。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-035-f2723f6df9.png" alt="Kubeflow 安装部署与使用 图 35" loading="lazy" decoding="async" />
<figcaption>图 35</figcaption>
</figure>

<p>创建好后进入jupyter内创建一个python3工具。在其中可以进行机器学习代码的开发。同时可以使用nvidia-smi命令在pod内部查看和适用到我们的GPU</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-036-56b06020ae.png" alt="Kubeflow 安装部署与使用 图 36" loading="lazy" decoding="async" />
<figcaption>图 36</figcaption>
</figure>

<p>一切准备就绪后我们就可以开始用jupyter进行模型训练</p>

<p>下面给出训练的代码</p>

<pre class="doc-code"><code>import os
import tensorflow as tf
import time
import numpy as np
from tensorflow.keras import layers, models
import matplotlib.pyplot as plt</code></pre>

<pre class="doc-code"><code>print(&quot;====检查 GPU 可用性====&quot;)
os.environ[&#x27;TF_FORCE_GPU_ALLOW_GROWTH&#x27;] = &#x27;true&#x27;</code></pre>

<pre class="doc-code"><code># 检查 GPU 是否可用
if tf.test.is_gpu_available():
print(&quot;\033[1;32m[GPU 可用] 将进行 GPU 和 CPU 训练对比\033[0m&quot;)
gpu_device = tf.config.list_physical_devices(&#x27;GPU&#x27;)[0]
print(f&quot;可用的 GPU: {gpu_device}&quot;)
else:
print(&quot;\033[1;31m[GPU 不可用] 只能使用 CPU 进行训练\033[0m&quot;)
exit()</code></pre>

<pre class="doc-code"><code>print(&quot;\n====加载和预处理数据====&quot;)
(train_images, train_labels), (test_images, test_labels) = tf.keras.datasets.mnist.load_data()
train_images = train_images.reshape((60000, 28, 28, 1)).astype(&#x27;float32&#x27;) / 255
test_images = test_images.reshape((10000, 28, 28, 1)).astype(&#x27;float32&#x27;) / 255</code></pre>

<details class="doc-collapsible">
<summary>展开代码片段（15 行）</summary>
<pre class="doc-code"><code>def create_model():
model = models.Sequential([
layers.Conv2D(32, (3, 3), activation=&#x27;relu&#x27;, input_shape=(28, 28, 1)),
layers.MaxPooling2D((2, 2)),
layers.Conv2D(64, (3, 3), activation=&#x27;relu&#x27;),
layers.MaxPooling2D((2, 2)),
layers.Conv2D(64, (3, 3), activation=&#x27;relu&#x27;),
layers.Flatten(),
layers.Dense(64, activation=&#x27;relu&#x27;),
layers.Dense(10, activation=&#x27;softmax&#x27;)
])
model.compile(optimizer=&#x27;adam&#x27;,
loss=&#x27;sparse_categorical_crossentropy&#x27;,
metrics=[&#x27;accuracy&#x27;])
return model</code></pre>
</details>

<pre class="doc-code"><code># GPU 训练
print(&quot;\n====开始 GPU 训练====&quot;)
with tf.device(&#x27;/GPU:0&#x27;):
gpu_model = create_model()
start_time = time.time()
gpu_history = gpu_model.fit(train_images, train_labels, epochs=10,
validation_split=0.2, batch_size=64, verbose=1)
gpu_time = time.time() - start_time</code></pre>

<pre class="doc-code"><code># CPU 训练
print(&quot;\n====开始 CPU 训练====&quot;)
os.environ[&#x27;CUDA_VISIBLE_DEVICES&#x27;] = &#x27;-1&#x27; # 禁用 GPU
with tf.device(&#x27;/CPU:0&#x27;):
cpu_model = create_model()
start_time = time.time()
cpu_history = cpu_model.fit(train_images, train_labels, epochs=10,
validation_split=0.2, batch_size=64, verbose=1)
cpu_time = time.time() - start_time</code></pre>

<pre class="doc-code"><code># 结果对比
print(&quot;\n====训练时间对比====&quot;)
print(f&quot;\033[1;34mGPU 训练时间: {gpu_time:.2f} 秒\033[0m&quot;)
print(f&quot;\033[1;34mCPU 训练时间: {cpu_time:.2f} 秒\033[0m&quot;)
print(f&quot;\033[1;32mGPU 加速比: {cpu_time / gpu_time:.2f}x\033[0m&quot;)</code></pre>

<pre class="doc-code"><code># 绘制训练过程的损失和准确率曲线
def plot_history(history, title):
acc = history.history[&#x27;accuracy&#x27;]
val_acc = history.history[&#x27;val_accuracy&#x27;]
loss = history.history[&#x27;loss&#x27;]
val_loss = history.history[&#x27;val_loss&#x27;]
epochs = range(1, len(acc) + 1)</code></pre>

<pre class="doc-code"><code>plt.figure(figsize=(12, 5))</code></pre>

<pre class="doc-code"><code>plt.subplot(1, 2, 1)
plt.plot(epochs, loss, &#x27;bo-&#x27;, label=&#x27;Training loss&#x27;)
plt.plot(epochs, val_loss, &#x27;ro-&#x27;, label=&#x27;Validation loss&#x27;)
plt.title(f&#x27;{title} - Training and validation loss&#x27;)
plt.xlabel(&#x27;Epochs&#x27;)
plt.ylabel(&#x27;Loss&#x27;)
plt.legend()</code></pre>

<pre class="doc-code"><code>plt.subplot(1, 2, 2)
plt.plot(epochs, acc, &#x27;bo-&#x27;, label=&#x27;Training accuracy&#x27;)
plt.plot(epochs, val_acc, &#x27;ro-&#x27;, label=&#x27;Validation accuracy&#x27;)
plt.title(f&#x27;{title} - Training and validation accuracy&#x27;)
plt.xlabel(&#x27;Epochs&#x27;)
plt.ylabel(&#x27;Accuracy&#x27;)
plt.legend()</code></pre>

<pre class="doc-code"><code>plt.show()</code></pre>

<pre class="doc-code"><code>print(&quot;\n====可视化 GPU 训练过程====&quot;)
plot_history(gpu_history, &quot;GPU Training&quot;)</code></pre>

<pre class="doc-code"><code>print(&quot;\n====可视化 CPU 训练过程====&quot;)
plot_history(cpu_history, &quot;CPU Training&quot;)</code></pre>

<pre class="doc-code"><code># 评估 GPU 模型
print(&quot;\n====评估 GPU 训练的模型====&quot;)
test_loss, test_acc = gpu_model.evaluate(test_images, test_labels, verbose=0)
print(f&#x27;\n\033[1;32mTest accuracy: {test_acc:.4f}\033[0m&#x27;)</code></pre>

<pre class="doc-code"><code># 保存 GPU 训练的模型
print(&quot;\n====保存 GPU 训练的模型====&quot;)
gpu_model.save(&#x27;mnist_model_gpu.keras&#x27;)
print(&quot;模型已保存为 mnist_model_gpu.keras&quot;)</code></pre>

<p>这段代码的主要功能是通过对比 GPU 和 CPU 在相同任务上的训练表现，来体现 GPU 的强大计算能力，尤其是在深度学习任务中的显著优势。代码首先检查当前环境中是否可用 GPU，并根据设备的可用性分别在 GPU 和 CPU 上训练一个简单的卷积神经网络（CNN），该网络用于对 MNIST 手写数字数据集进行分类。</p>

<p>具体来说，代码加载并预处理了 MNIST 数据集，然后定义了一个包含多个卷积层、池化层和全连接层的卷积神经网络模型。在确认 GPU 可用的情况下，代码在 GPU 上训练模型，并记录训练时间。接着，禁用 GPU，只使用 CPU 进行相同的训练任务，并再次记录时间。通过比较 GPU 和 CPU 的训练时间，代码展示了 GPU 在处理深度学习任务时的加速效果。</p>

<p>此外，代码还通过绘制训练过程中的损失和准确率曲线，直观地展示了模型在训练和验证集上的表现。这不仅有助于理解模型的训练过程，还可以用于分析模型是否出现过拟合或欠拟合的现象。</p>

<p>在一个配备1个CPU和4GB内存的环境下运行这段代码，可以清楚地看到 GPU 在深度学习任务中的优势。即便在有限的资源配置下，GPU 仍能显著加速训练过程，从而提高了计算效率和任务完成的速度。通过这种对比分析，有效地展示了 GPU 的强大功能和在深度学习领域中的重要性。</p>

<p>重要部分为通过使用with tf.device(&#x27;/GPU:0&#x27;): 来使用指定的GPU进行训练</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-037-590fa6f046.png" alt="Kubeflow 安装部署与使用 图 37" loading="lazy" decoding="async" />
<figcaption>图 37</figcaption>
</figure>

<p>这是在同样规格下的训练见过</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-038-befde4d79f.png" alt="Kubeflow 安装部署与使用 图 38" loading="lazy" decoding="async" />
<figcaption>图 38</figcaption>
</figure>

<p>同时在训练的过程中使用nvidia-smi命令可以查看到硬件GPU的使用情况</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-039-efba2bf8c2.png" alt="Kubeflow 安装部署与使用 图 39" loading="lazy" decoding="async" />
<figcaption>图 39</figcaption>
</figure>

<p>比如上图中可以看出在训练过程中GPU的利用率分别在9%左右，说明我们的任务成功的调用了GPU进行计算。</p>

### Pipline

<p>Kubeflow Pipelines 是 Kubeflow 项目中的一个核心模块，专注于构建、部署和管理复杂的机器学习工作流。它提供了一整套用于设计和自动化机器学习流水线的工具，使数据科学家和工程师能够更加高效地构建、管理和监控机器学习模型的训练和部署过程。通过 Kubeflow Pipelines，用户可以轻松地定义、分享、重用和自动化复杂的工作流。</p>

<p>在pipline中可以上传制作好的.gz文件yaml文件等。创建好流程图后会有如下图形界面上显示。具体的制作过程可以参考官方文档https://www.kubeflow.org/docs/components/pipelines/getting-started/</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-040-72e45fdf14.png" alt="Kubeflow 安装部署与使用 图 40" loading="lazy" decoding="async" />
<figcaption>图 40</figcaption>
</figure>

<pre class="doc-code"><code>import kfp
from kfp import dsl
from kfp.dsl import component, Input, Output, Dataset, Model</code></pre>

<details class="doc-collapsible">
<summary>展开代码片段（19 行）</summary>
<pre class="doc-code"><code># Step 1: 数据下载和预处理
@component(
base_image=&#x27;python:3.8-slim&#x27;,
packages_to_install=[
&#x27;pandas&#x27;,
&#x27;scikit-learn&#x27;,
&#x27;joblib&#x27;,
&#x27;numpy&#x27;,
&#x27;requests&#x27;
]
)
def preprocess_data_op(output_data: Output[Dataset]):
print(&quot;开始执行 preprocess_data_op...&quot;)
try:
import pandas as pd
print(&quot;成功导入 pandas 模块。&quot;)
except ImportError as e:
print(f&quot;导入 pandas 失败: {e}&quot;)
raise e</code></pre>
</details>

<pre class="doc-code"><code>from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
import os</code></pre>

<pre class="doc-code"><code>print(&quot;正在下载数据集...&quot;)
url = &quot;https://raw.githubusercontent.com/jbrownlee/Datasets/master/pima-indians-diabetes.data.csv&quot;
columns = [&#x27;Pregnancies&#x27;, &#x27;Glucose&#x27;, &#x27;BloodPressure&#x27;, &#x27;SkinThickness&#x27;, &#x27;Insulin&#x27;, &#x27;BMI&#x27;, &#x27;DiabetesPedigreeFunction&#x27;, &#x27;Age&#x27;, &#x27;Outcome&#x27;]
data = pd.read_csv(url, names=columns)
print(&quot;数据集下载完成。&quot;)</code></pre>

<pre class="doc-code"><code># 数据清洗和特征工程
print(&quot;正在进行数据清洗和特征工程...&quot;)
X = data.drop(&#x27;Outcome&#x27;, axis=1)
y = data[&#x27;Outcome&#x27;]</code></pre>

<pre class="doc-code"><code># 标准化特征
print(&quot;正在标准化特征...&quot;)
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)</code></pre>

<pre class="doc-code"><code># 划分训练集和测试集
print(&quot;正在划分训练集和测试集...&quot;)
X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)</code></pre>

<pre class="doc-code"><code># 保存预处理后的数据
print(&quot;正在保存预处理后的数据...&quot;)
os.makedirs(output_data.path, exist_ok=True)
pd.DataFrame(X_train).to_csv(os.path.join(output_data.path, &#x27;X_train.csv&#x27;), index=False)
pd.DataFrame(X_test).to_csv(os.path.join(output_data.path, &#x27;X_test.csv&#x27;), index=False)
pd.DataFrame(y_train).to_csv(os.path.join(output_data.path, &#x27;y_train.csv&#x27;), index=False)
pd.DataFrame(y_test).to_csv(os.path.join(output_data.path, &#x27;y_test.csv&#x27;), index=False)</code></pre>

<pre class="doc-code"><code>print(f&quot;数据预处理完成并已保存到 {output_data.path}。&quot;)</code></pre>

<details class="doc-collapsible">
<summary>展开代码片段（18 行）</summary>
<pre class="doc-code"><code># Step 2: 模型训练
@component(
base_image=&#x27;python:3.8-slim&#x27;,
packages_to_install=[
&#x27;pandas&#x27;,
&#x27;scikit-learn&#x27;,
&#x27;joblib&#x27;,
&#x27;numpy&#x27;
]
)
def train_model_op(input_data: Input[Dataset], output_model: Output[Model]):
print(&quot;开始执行 train_model_op...&quot;)
try:
import pandas as pd
print(&quot;成功导入 pandas 模块。&quot;)
except ImportError as e:
print(f&quot;导入 pandas 失败: {e}&quot;)
raise e</code></pre>
</details>

<pre class="doc-code"><code>from sklearn.linear_model import LogisticRegression
import joblib
import os</code></pre>

<pre class="doc-code"><code>print(&quot;正在加载训练数据...&quot;)
X_train = pd.read_csv(os.path.join(input_data.path, &#x27;X_train.csv&#x27;))
y_train = pd.read_csv(os.path.join(input_data.path, &#x27;y_train.csv&#x27;))</code></pre>

<pre class="doc-code"><code># 训练模型
print(&quot;正在训练模型...&quot;)
model = LogisticRegression()
model.fit(X_train, y_train.values.ravel())</code></pre>

<pre class="doc-code"><code># 创建输出目录并保存模型
os.makedirs(output_model.path, exist_ok=True) # 确保输出目录存在
model_path = os.path.join(output_model.path, &#x27;trained_model.joblib&#x27;)
joblib.dump(model, model_path)
print(f&quot;模型训练完成并已保存到 {model_path}。&quot;)</code></pre>

<details class="doc-collapsible">
<summary>展开代码片段（18 行）</summary>
<pre class="doc-code"><code># Step 3: 模型评估
@component(
base_image=&#x27;python:3.8-slim&#x27;,
packages_to_install=[
&#x27;pandas&#x27;,
&#x27;scikit-learn&#x27;,
&#x27;joblib&#x27;,
&#x27;numpy&#x27;
]
)
def evaluate_model_op(input_data: Input[Dataset], input_model: Input[Model]):
print(&quot;开始执行 evaluate_model_op...&quot;)
try:
import pandas as pd
print(&quot;成功导入 pandas 模块。&quot;)
except ImportError as e:
print(f&quot;导入 pandas 失败: {e}&quot;)
raise e</code></pre>
</details>

<pre class="doc-code"><code>from sklearn.metrics import accuracy_score
import joblib
import os # 添加os模块的导入</code></pre>

<pre class="doc-code"><code>print(&quot;正在加载测试数据和模型...&quot;)
X_test = pd.read_csv(os.path.join(input_data.path, &#x27;X_test.csv&#x27;))
y_test = pd.read_csv(os.path.join(input_data.path, &#x27;y_test.csv&#x27;))
model = joblib.load(os.path.join(input_model.path, &#x27;trained_model.joblib&#x27;))</code></pre>

<pre class="doc-code"><code># 预测和评估
print(&quot;正在进行模型预测和评估...&quot;)
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)</code></pre>

<pre class="doc-code"><code>print(f&quot;模型准确率: {accuracy}&quot;)</code></pre>

<pre class="doc-code"><code># Step 4: Pipeline 定义
@dsl.pipeline(
name=&#x27;Diabetes Classifier Pipeline&#x27;,
description=&#x27;A pipeline to train and evaluate a diabetes classifier model&#x27;
)
def diabetes_pipeline():
preprocess = preprocess_data_op()
train = train_model_op(input_data=preprocess.outputs[&#x27;output_data&#x27;])
evaluate = evaluate_model_op(input_data=preprocess.outputs[&#x27;output_data&#x27;], input_model=train.outputs[&#x27;output_model&#x27;])</code></pre>

<pre class="doc-code"><code># Compile the pipeline
if __name__ == &quot;__main__&quot;:
kfp.compiler.Compiler().compile(diabetes_pipeline, &#x27;diabetes_pipeline.yaml&#x27;)</code></pre>

<p>还需要运行pvc文件</p>

<pre class="doc-code"><code>apiVersion: v1
kind: PersistentVolumeClaim
metadata:
name: kubeflow-test-pv
namespace: kubeflow-user-example-com
spec:</code></pre>

<p>accessModes:</p>

<p>- ReadWriteOnce</p>

<pre class="doc-code"><code>resources:
requests:
storage: 128Mi</code></pre>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-041-9cf53e4f16.png" alt="Kubeflow 安装部署与使用 图 41" loading="lazy" decoding="async" />
<figcaption>图 41</figcaption>
</figure>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-042-76f3f42ed2.png" alt="Kubeflow 安装部署与使用 图 42" loading="lazy" decoding="async" />
<figcaption>图 42</figcaption>
</figure>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-043-c13ae49cc8.png" alt="Kubeflow 安装部署与使用 图 43" loading="lazy" decoding="async" />
<figcaption>图 43</figcaption>
</figure>

<p>这个Python文件主要定义了一个基于Kubeflow Pipelines (KFP) 的数据处理与机器学习模型训练与评估的Pipeline，用于处理糖尿病分类任务。以下是该文件的功能和作用总结：</p>

<p>第一步：数据下载和预处理</p>

<p>文件中首先定义了 preprocess_data_op 组件，用于下载糖尿病数据集并进行数据预处理。具体操作包括数据下载、数据清洗、特征标准化以及训练集和测试集的划分。预处理后的数据被保存到指定的输出路径中，以便后续的模型训练和评估使用。</p>

<p>第二步：模型训练</p>

<p>接下来，文件定义了 train_model_op 组件，用于使用预处理后的训练数据来训练一个逻辑回归模型。训练好的模型会被保存到指定的输出路径中。通过使用 scikit-learn 库，组件能够快速实现模型的训练，并为后续的模型评估步骤提供一个已训练的模型文件。</p>

<p>第三步：模型评估</p>

<p>文件中还定义了 evaluate_model_op 组件，用于加载测试数据和训练好的模型，并使用测试数据对模型进行预测和评估。该组件计算并输出模型的准确率，作为模型性能的衡量标准。评估结果可以用于判断模型的有效性。</p>

<p>第四步：Pipeline 定义与编译</p>

<p>最后，文件定义了一个名为 diabetes_pipeline 的Pipeline，将上述三个组件串联在一起。通过 dsl.pipeline 装饰器，将数据预处理、模型训练和模型评估的步骤组合成一个完整的工作流。该Pipeline最终被编译为一个YAML文件（diabetes_pipeline.yaml），可以在Kubeflow环境中部署和运行。</p>

<p>总体而言，这个示例展示了 Argo Workflow 的基本用法，通过定义简单的任务和依赖关系，实现了在 Kubernetes 环境中的自动化工作流管理</p>

<p>假设现在你想写一个机器学习的 pipeline，大概抽象成几个步骤。</p>

<p>读取数据 -&gt; 进行训练 -&gt; 保存模型</p>

<p>以上的步骤可以通过pipline来实现，同时可以通过对应的流程输出来很好的管理模型数据之间的输入输出关系，方便操作与控制。</p>

<p>构建好后通过create run来运行对应的pipline实现我们的预期功能</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-044-36eb36e39e.png" alt="Kubeflow 安装部署与使用 图 44" loading="lazy" decoding="async" />
<figcaption>图 44</figcaption>
</figure>

<p>运行后可以在后台查看对应的pod是否正常启动，来执行任务。</p>

<p>一个大型的pipline可以兼顾多个方面，通过对自己工作流的理解，将模型与数据处理模块化，可以提高利用率。复用不同的模块并且</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-045-87c0942273.png" alt="Kubeflow 安装部署与使用 图 45" loading="lazy" decoding="async" />
<figcaption>图 45</figcaption>
</figure>

<p>对于需要多次执行，或者不同训练任务有共同的预处理项目。可以根据名字来使用之前处理好的缓存。提升训练效率</p>

### AutoML

<p>AutoML 是机器学习比较热的领域，主要用来模型自动优化和超参数调整，这里其实是用的 Katib来实现的，一个基于k8s的 AutoML 项目，详细见https://github.com/kubeflow/katib。</p>

<p>Katib 主要提供了 超参数调整(Hyperparameter Tuning)，早停法(Early Stopping)和神经网络架构搜索(Neural Architecture Search) Katib 支持多种超参数优化算法，包括随机搜索、贝叶斯优化和 HyperBand。这些算法可以帮助开发者在给定的参数空间中高效地搜索最佳超参数配置。通过定义实验，用户可以指定要调整的超参数及其范围、优化目标（如准确率或损失），以及使用的搜索算法。Katib 还支持提前停止策略，允许在训练过程中根据模型性能动态终止不佳的实验，从而节省计算资源。此外，Katib 不仅限于超参数调优，还提供了神经网络结构搜索（Neural Architecture Search, NAS）的功能。尽管这一功能仍在不断完善中，但它为用户提供了探索不同网络架构的可能性，进一步提升模型的表现。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-046-e5988c66f3.png" alt="Kubeflow 安装部署与使用 图 46" loading="lazy" decoding="async" />
<figcaption>图 46</figcaption>
</figure>

- Metadata：为实验提供基本元数据，如实验的名称和命名空间。

- Trial Thresholds：设定试验运行的条件和阈值。

- Objective：定义实验的主要目标和优化方向。

- Search Algorithm：选择用于超参数优化的搜索算法。

- Early Stopping：配置提前终止实验的规则，以避免资源浪费。

- Hyper Parameters：定义和配置实验中要调整的超参数。

- Metrics Collector：设置如何收集实验过程中的性能指标。

- Trial Template：定义试验的运行模板，包括如何部署和评估模型。

<p>这些功能结合在一起，使得 Kubeflow 成为一个功能全面的机器学习平台，能够支持从数据处理到模型训练和部署的完整流程。</p>

<p>通过点击edit的方式来编辑yaml文件从而进行动态的调整参数。</p>

<p>也可以点击jupyter新建一个python文件来进行模型参数的优化。流程如下：</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-047-9528050180.png" alt="Kubeflow 安装部署与使用 图 47" loading="lazy" decoding="async" />
<figcaption>图 47</figcaption>
</figure>

<p>新建文件notebooks如6.1节所示。创建好一个py文件后，在terminal中执行下面命令下载所需的库。</p>

<pre class="doc-code"><code>pip install kubeflow-katib</code></pre>

<p>下载完成后进入编辑目录填入下方脚本</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-048-a711ab7871.png" alt="Kubeflow 安装部署与使用 图 48" loading="lazy" decoding="async" />
<figcaption>图 48</figcaption>
</figure>

<pre class="doc-code"><code>import kubeflow.katib as katib</code></pre>

<pre class="doc-code"><code># Step 1. Create an objective function.
def objective(parameters):
# Import required packages.
import time
time.sleep(5)
# Calculate objective function.
result = 4 * int(parameters[&quot;a&quot;]) - float(parameters[&quot;b&quot;]) ** 2
# Katib parses metrics in this format: &lt;metric-name&gt;=&lt;metric-value&gt;.
print(f&quot;result={result}&quot;)</code></pre>

<pre class="doc-code"><code># Step 2. Create HyperParameter search space.
parameters = {
&quot;a&quot;: katib.search.int(min=10, max=20),
&quot;b&quot;: katib.search.double(min=0.1, max=0.2)
}</code></pre>

<pre class="doc-code"><code># Step 3. Create Katib Experiment.
katib_client = katib.KatibClient()
name = &quot;tune-experiment&quot;
katib_client.tune(
name=name,
objective=objective,
parameters=parameters,
objective_metric_name=&quot;result&quot;,
max_trial_count=12
)</code></pre>

<pre class="doc-code"><code># Step 4. Get the best HyperParameters.
print(katib_client.get_optimal_hyperparameters(name))</code></pre>

<p>运行后可以在autoML中查看参数优化文件和整体流程。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-049-b48b4cc557.png" alt="Kubeflow 安装部署与使用 图 49" loading="lazy" decoding="async" />
<figcaption>图 49</figcaption>
</figure>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-050-8a86904009.png" alt="Kubeflow 安装部署与使用 图 50" loading="lazy" decoding="async" />
<figcaption>图 50</figcaption>
</figure>

<p>这段代码通过定义一个目标函数来自动进行超参数优化，使用随机搜索算法对该目标函数的形式是 result=4a - b^2，其中参数 a 是整数，范围为 10 到 20，参数 b 是浮点数，范围为 0.1 到 0.2。首先，代码定义了这个目标函数，然后创建了超参数的搜索空间。接着，使用Kubeflow Katib的 KatibClient 启动实验，并指定目标函数、参数范围和最大实验次数（12次）。最后，通过 katib_client.get_optimal_hyperparameters(name) 方法获取并输出最优的超参数组合，从而实现自动化的超参数调优，以优化指定的目标函数。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-051-d110e5a877.png" alt="Kubeflow 安装部署与使用 图 51" loading="lazy" decoding="async" />
<figcaption>图 51</figcaption>
</figure>

<p>a的取值范围为10-20，b的取值范围为0.1-0.2。在这个条件下使用随机搜索算法找到F的最大值。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-052-bd39b0c404.png" alt="Kubeflow 安装部署与使用 图 52" loading="lazy" decoding="async" />
<figcaption>图 52</figcaption>
</figure>

<p>还可以根据自己的需求，修改目标函数和对应的优化算法。通过这种方式可以方便的为机器学习算法中调优参数优化提供很大的便利。</p>

<p>下面给出一个更加复杂的计算式与使用其他算法计算的示例：</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-053-6893802aa9.png" alt="Kubeflow 安装部署与使用 图 53" loading="lazy" decoding="async" />
<figcaption>图 53</figcaption>
</figure>

<pre class="doc-code"><code>import kubeflow.katib as katib</code></pre>

<pre class="doc-code"><code># Step 1. Create an objective function.
def objective(parameters):
# Import required packages.
import time
import math
time.sleep(5)</code></pre>

<pre class="doc-code"><code># Calculate a more complex objective function.
a = int(parameters[&quot;a&quot;])
b = float(parameters[&quot;b&quot;])</code></pre>

<pre class="doc-code"><code># 复杂的目标函数示例：结合多项式、对数和三角函数的组合
result = (3 * a ** 2 + 2 * b - math.sin(a * b)) / (1 + math.log(b + 0.1)) + math.sqrt(abs(a - b))</code></pre>

<pre class="doc-code"><code># Katib parses metrics in this format: &lt;metric-name&gt;=&lt;metric-value&gt;.
print(f&quot;result={result}&quot;)</code></pre>

<pre class="doc-code"><code># Step 2. Create HyperParameter search space.
parameters = {
&quot;a&quot;: katib.search.int(min=10, max=20),
&quot;b&quot;: katib.search.double(min=0.1, max=0.2)
}</code></pre>

<details class="doc-collapsible">
<summary>展开代码片段（12 行）</summary>
<pre class="doc-code"><code># Step 3. Create Katib Experiment.
katib_client = katib.KatibClient()
name = &quot;tune-experiment-for-kalibbase&quot;
katib_client.tune(
name=name,
objective=objective,
parameters=parameters,
algorithm_name=&quot;bayesianoptimization&quot;,
objective_metric_name=&quot;result&quot;,
#objective_type=&quot;minimize&quot;, # 指定最小化目标函数
max_trial_count=12
)</code></pre>
</details>

<pre class="doc-code"><code># Step 4. Get the best HyperParameters.
print(katib_client.get_optimal_hyperparameters(name))</code></pre>

<p>与上述例子对比起来修改的点不多，只有result表达式，并且在katib_client.tune中添加字段algorithm_name=&quot;bayesianoptimization&quot;,就可以以贝叶斯算法计算表达式的最大值。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-054-62ddf115b7.png" alt="Kubeflow 安装部署与使用 图 54" loading="lazy" decoding="async" />
<figcaption>图 54</figcaption>
</figure>

### 多租户使用kubeflow

<p>Kubelfow支持使用profile的方式创建新用户。编辑一下文件创建用户。</p>

<pre class="doc-code"><code>apiVersion: kubeflow.org/v1beta1
kind: Profile
metadata:
name: test # 用户namespace
spec:
owner:
kind: User
name: huhu@test.com # 用户名</code></pre>

<p>其中 kind表示用户的权限。创建好后执行命令kubectl apply -f new-profile.yaml</p>

<p>通过Kubectl get profile来查看创建状态</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-055-ec3d1d1d52.png" alt="Kubeflow 安装部署与使用 图 55" loading="lazy" decoding="async" />
<figcaption>图 55</figcaption>
</figure>

<p>之后由于kubeflow是通过configmap来管理用户信息的。所以需要修改dex组件的configmap</p>

<pre class="doc-code"><code>Kubectl edit cm -n auth dex</code></pre>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-056-876ebfe94d.png" alt="Kubeflow 安装部署与使用 图 56" loading="lazy" decoding="async" />
<figcaption>图 56</figcaption>
</figure>

<p>标记的位置存储着默认的user信息。新加一下内容：</p>

<pre class="doc-code"><code>- email: huhu@test.com
hash: $2y$12$sgKXohry9ZCcZE/AXtxbgOWPD/elNJTslR6I1bpi.ordASFdg3Vmi
username: huhu</code></pre>

<p>其中email为刚刚创建的用户的账户，hash为登录的密码但是以hash的方式展示。</p>

<p>需要apt install python3-pip 安装pip。</p>

<p>创建密码方式前提为pip install passlib bcrypt 之后执行一下的python代码</p>

<pre class="doc-code"><code>python3 -c &#x27;from passlib.hash import bcrypt; import getpass; print(bcrypt.using(rounds=12, ident=&quot;2y&quot;).hash(getpass.getpass()))&#x27;</code></pre>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-057-12fbe1d1f4.png" alt="Kubeflow 安装部署与使用 图 57" loading="lazy" decoding="async" />
<figcaption>图 57</figcaption>
</figure>

<p>执行命令后输入想要加密的登录密码，如huhu，之后会生成一段hash值，将其填入上述的cm配置中。保存退出后，重启pod就可以用新用户登录kubeflow</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-058-2df8d575a3.png" alt="Kubeflow 安装部署与使用 图 58" loading="lazy" decoding="async" />
<figcaption>图 58</figcaption>
</figure>

<p>不同的用户可以在不同的命名空间下操作和适用kubeflow。也可以在manage contributors来进行不同用户间的合作管理</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-059-4a9bdc95a0.png" alt="Kubeflow 安装部署与使用 图 59" loading="lazy" decoding="async" />
<figcaption>图 59</figcaption>
</figure>

### kserve

<p>KServe是一个开源的云原生模型服务平台，旨在简化在Kubernetes上部署和运行机器学习模型的过程，支持多种机器学习框架、具备弹性扩容能力。KServe通过定义简单的YAML文件，提供声明式的API来部署模型，使得配置和管理模型服务变得更加容易。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-060-f0c4cc7e33.png" alt="Kubeflow 安装部署与使用 图 60" loading="lazy" decoding="async" />
<figcaption>图 60</figcaption>
</figure>

<p>如何将我们训练后的模型部署起来，在前面的例子中我们训练了一个模型。叫做mnist_cnn_model.keras。现在下面给出如何将这个模型部署使用起来。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-061-e3059f9b5f.png" alt="Kubeflow 安装部署与使用 图 61" loading="lazy" decoding="async" />
<figcaption>图 61</figcaption>
</figure>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-062-6681cd7a09.png" alt="Kubeflow 安装部署与使用 图 62" loading="lazy" decoding="async" />
<figcaption>图 62</figcaption>
</figure>

<p>在控制端通过jupyter的模型名称找到对应的pod。之后describe查找到模型对应的存储pvc</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-063-6e9dcb315f.png" alt="Kubeflow 安装部署与使用 图 63" loading="lazy" decoding="async" />
<figcaption>图 63</figcaption>
</figure>

<p>之后编辑yaml文件，其中需要注意的是namespace应当与所运行的pod一致。同时在storageUri中正确填写对应的pvc名字与模型的存储路径。</p>

<pre class="doc-code"><code>apiVersion: &quot;serving.kserve.io/v1beta1&quot;
kind: &quot;InferenceService&quot;
metadata:
name: &quot;mnist-cnn-service&quot;
namespace: kubeflow-user-example-com
spec:
predictor:
tensorflow:
storageUri: &quot;pvc://model-show-workspace/1/mnist_cnn_model.keras&quot;</code></pre>

<p>在保存的模型中执行下面代码，生成可被识别的模型</p>

<pre class="doc-code"><code>import tensorflow as tf</code></pre>

<pre class="doc-code"><code># 加载 .keras 模型
model = tf.keras.models.load_model(&#x27;/home/jovyan/1/mnist_cnn_model.keras&#x27;)</code></pre>

<pre class="doc-code"><code># 将模型保存为 SavedModel 格式
model.save(&#x27;/home/jovyan/1&#x27;, save_format=&#x27;tf&#x27;)</code></pre>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-064-50237c6be5.png" alt="Kubeflow 安装部署与使用 图 64" loading="lazy" decoding="async" />
<figcaption>图 64</figcaption>
</figure>

<p>之后应用文件等待pod正常运行</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-065-d05c2c371d.png" alt="Kubeflow 安装部署与使用 图 65" loading="lazy" decoding="async" />
<figcaption>图 65</figcaption>
</figure>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-066-4e73d8ca4b.png" alt="Kubeflow 安装部署与使用 图 66" loading="lazy" decoding="async" />
<figcaption>图 66</figcaption>
</figure>

<p>得到部署起来的用于预测的predict服务。可以将刚刚训练好的模型对外提供服务，通过curl请求对应的svc得到response。</p>

<p>在dasbord中也可以查看到部署的模型</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-067-126e929aa6.png" alt="Kubeflow 安装部署与使用 图 67" loading="lazy" decoding="async" />
<figcaption>图 67</figcaption>
</figure>

## 将kubeflow与向量数据库整milvus合使用

<p>对于大量模型训练来说，有一个好的向量数据库可以更加方便的处理数据的输入和输出，因此现在给出将kubeflow与milvus向量数据库结合起来使用。</p>

### 部署使用milvus

<p>详见我的另一篇技术文档”向量化数据库milvus”</p>

### 在jupyter中使用k8s集群中的milvus

<p>由于milvus是部署在k8s集群中的，因此在kubeflow中的jupyter中使用需要将milvus准备好。下面给出一个直接的示例</p>

<pre class="doc-code"><code>from pymilvus import connections, Collection, FieldSchema, CollectionSchema, DataType
import numpy as np</code></pre>

<pre class="doc-code"><code># 连接到 Milvus 实例
connections.connect(alias=&quot;default&quot;, host=&quot;192.168.0.208&quot;, port=&quot;31011&quot;)
print(&quot;已连接到 Milvus&quot;)</code></pre>

<pre class="doc-code"><code># 创建集合
fields = [
FieldSchema(name=&quot;id&quot;, dtype=DataType.INT64, is_primary=True),
FieldSchema(name=&quot;vector&quot;, dtype=DataType.FLOAT_VECTOR, dim=128)
]
schema = CollectionSchema(fields, description=&quot;用于演示的集合&quot;)
collection = Collection(name=&quot;demo_collection_2&quot;, schema=schema) # 使用新的集合名称
print(f&quot;集合 {collection.name} 已创建&quot;)</code></pre>

<pre class="doc-code"><code># 插入向量数据
vectors = np.random.random((20, 128)).astype(np.float32) # 插入20个向量
collection.insert([list(range(20)), vectors])
print(&quot;已将数据插入集合&quot;)</code></pre>

<pre class="doc-code"><code># 为向量字段创建索引
index_params = {
&quot;metric_type&quot;: &quot;L2&quot;,
&quot;index_type&quot;: &quot;IVF_FLAT&quot;, # 选择适合的索引类型
&quot;params&quot;: {&quot;nlist&quot;: 128}
}
collection.create_index(field_name=&quot;vector&quot;, index_params=index_params)
print(&quot;索引已创建&quot;)</code></pre>

<pre class="doc-code"><code># 加载集合
collection.load()
print(&quot;集合已加载到内存&quot;)</code></pre>

<pre class="doc-code"><code># 查询向量数据
search_params = {&quot;metric_type&quot;: &quot;L2&quot;, &quot;params&quot;: {&quot;nprobe&quot;: 10}}
query_vectors = np.random.random((5, 128)).astype(np.float32) # 查询5个向量
search_results = collection.search(query_vectors, &quot;vector&quot;, search_params, limit=3)
for i, result in enumerate(search_results):
print(f&quot;查询向量 {i+1} 的前三个结果: {result}&quot;)</code></pre>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-068-755696ac70.png" alt="Kubeflow 安装部署与使用 图 68" loading="lazy" decoding="async" />
<figcaption>图 68</figcaption>
</figure>

<p>在jupyter中新建一个python文件，将上述代码复制进去。处理好依赖相关的库运行。</p>

<p>得到结果如上所示。同时在milvus的可视化界面中也可以查询到我们的数据。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-069-051df04e5b.png" alt="Kubeflow 安装部署与使用 图 69" loading="lazy" decoding="async" />
<figcaption>图 69</figcaption>
</figure>

<p>这段代码展示了如何使用 Milvus 向量数据库来管理和查询高维向量数据。具体而言，代码首先连接到 Milvus 实例，然后创建一个名为 demo_collection_2 的集合，其中包含两个字段：一个用于存储整数 ID，另一个用于存储128维的浮点数向量。接着，代码生成并插入随机向量数据，为向量字段创建索引，并将集合加载到内存中。最后，代码对新的随机向量执行相似性搜索，返回最接近的结果。在 AI 和机器学习领域，这种向量搜索功能通常用于实现图像检索、文本搜索、推荐系统等应用，通过快速查找相似数据来支持复杂的预测和分类任务。</p>

### Milvus存储非结构化数据

<p>由于milvus是向量数据库，因此下面给出一个可以将图片作为非结构数据存储到数据库中的方式</p>

<pre class="doc-code"><code>from pymilvus import connections, Collection, FieldSchema, CollectionSchema, DataType
import numpy as np
from tensorflow.keras.applications.resnet50 import ResNet50, preprocess_input
from tensorflow.keras.preprocessing import image
from tensorflow.keras.models import Model
from PIL import Image
import matplotlib.pyplot as plt
import time</code></pre>

<pre class="doc-code"><code># 连接到 Milvus 实例
connections.connect(alias=&quot;default&quot;, host=&quot;192.168.0.208&quot;, port=&quot;31011&quot;)
print(&quot;已连接到 Milvus&quot;)</code></pre>

<pre class="doc-code"><code># 加载预训练的ResNet50模型并去掉最后的分类层，用于特征提取
base_model = ResNet50(weights=&#x27;imagenet&#x27;)
model = Model(inputs=base_model.input, outputs=base_model.get_layer(&#x27;avg_pool&#x27;).output)</code></pre>

<pre class="doc-code"><code># 动态生成集合名称，避免冲突
collection_name = f&quot;image_collection_{int(time.time())}&quot;</code></pre>

<pre class="doc-code"><code># 定义集合
fields = [
FieldSchema(name=&quot;id&quot;, dtype=DataType.INT64, is_primary=True, auto_id=True), # 使用 auto_id 自动生成ID
FieldSchema(name=&quot;vector&quot;, dtype=DataType.FLOAT_VECTOR, dim=2048), # ResNet50的输出是2048维向量
FieldSchema(name=&quot;img_path&quot;, dtype=DataType.VARCHAR, max_length=255) # 存储图片路径
]
schema = CollectionSchema(fields, description=&quot;用于存储图片向量的集合&quot;)
collection = Collection(name=collection_name, schema=schema)
print(f&quot;集合 {collection.name} 已创建&quot;)</code></pre>

<pre class="doc-code"><code># 图片列表
image_paths = [&quot;3.jpg&quot;, &quot;7.jpg&quot;, &quot;9.jpg&quot;, &quot;third.jpg&quot;]</code></pre>

<pre class="doc-code"><code># 提取并存储图片特征向量和路径
all_features = []
all_paths = []</code></pre>

<pre class="doc-code"><code>for img_path in image_paths:
# 加载图片并进行预处理
img = image.load_img(img_path, target_size=(224, 224))
x = image.img_to_array(img)
x = np.expand_dims(x, axis=0)
x = preprocess_input(x)</code></pre>

<pre class="doc-code"><code># 提取图片的特征向量
features = model.predict(x).flatten().tolist() # 转换为列表以插入 Milvus</code></pre>

<pre class="doc-code"><code># 收集数据
all_features.append(features)
all_paths.append(img_path)</code></pre>

<pre class="doc-code"><code># 将所有图片的特征向量和路径存储到 Milvus 中
entities = [
all_features, # 向量数据
all_paths # 路径数据
]
collection.insert(entities)
print(f&quot;图片已存储&quot;)</code></pre>

<pre class="doc-code"><code># 为向量字段创建索引
index_params = {
&quot;metric_type&quot;: &quot;L2&quot;,
&quot;index_type&quot;: &quot;IVF_FLAT&quot;,
&quot;params&quot;: {&quot;nlist&quot;: 128}
}
collection.create_index(field_name=&quot;vector&quot;, index_params=index_params)
print(&quot;索引已创建&quot;)</code></pre>

<pre class="doc-code"><code># 加载集合
collection.load()
print(&quot;集合已加载到内存&quot;)</code></pre>

<pre class="doc-code"><code># 查询与某张图片最相似的图片
query_img_path = &quot;third.jpg&quot; # 要查询的图片</code></pre>

<pre class="doc-code"><code># 加载查询图片并提取特征向量
img = image.load_img(query_img_path, target_size=(224, 224))
x = image.img_to_array(img)
x = np.expand_dims(x, axis=0)
x = preprocess_input(x)
query_features = model.predict(x).flatten().tolist()</code></pre>

<pre class="doc-code"><code># 查询与这张图片最相似的图片（只返回一个结果）
search_params = {&quot;metric_type&quot;: &quot;L2&quot;, &quot;params&quot;: {&quot;nprobe&quot;: 10}}
search_results = collection.search([query_features], &quot;vector&quot;, search_params, limit=1, output_fields=[&quot;img_path&quot;])</code></pre>

<details class="doc-collapsible">
<summary>展开代码片段（15 行）</summary>
<pre class="doc-code"><code># 读取查询结果并展示图片
for hits in search_results:
for hit in hits:
result_img_path = hit.entity.get(&#x27;img_path&#x27;)
if result_img_path:
try:
result_img = Image.open(result_img_path)
plt.imshow(result_img)
plt.title(f&quot;检索到的图片: {result_img_path}&quot;)
plt.axis(&#x27;off&#x27;)
plt.show()
except Exception as e:
print(f&quot;无法打开图片 {result_img_path}: {e}&quot;)
else:
print(&quot;未找到 &#x27;img_path&#x27; 字段&quot;)</code></pre>
</details>

<p>运行后得到结果如下所示，我们通过上述的代码存储了4张图片进入milvus由于是非结构化向量存储，所以我们首先需要对图片进行向量化处理，代码中通过一个模型的最后一层输入，将一个图片分解为2048维的向量。通过将4张图片都分解后用一个2048维度的数组表示一张图片</p>

<p>最后通过查询的方式，将我们想要的照片从数据库中查询出来。通过这个例子很好的展示了如何使用向量化数据库milvus以及如何将一个图片进行向量化存储与查询的方式。</p>

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-070-6235f2ba52.png" alt="Kubeflow 安装部署与使用 图 70" loading="lazy" decoding="async" />
<figcaption>图 70</figcaption>
</figure>

## 总结

<figure class="doc-figure">
<img src="/images/blog/kubeflow-install-deploy-use/image-071-4ee0530855.png" alt="Kubeflow 安装部署与使用 图 71" loading="lazy" decoding="async" />
<figcaption>图 71</figcaption>
</figure>

<p>一个简单的machine learning运行流程如上所示</p>

<p>整个流水线包括以下几部分：</p>

- 构建快速算法实验的环境(experimentation)，这里的步骤已经过编排，各个步骤之间的转换是自动执行的，这样可以快速迭代实验，并更好地准备将整个流水线移至生产环境，在这个环境中算法研究员只进行模块内部的工作。

- 构建可复用的生产环境流水线，组件的源代码模块化，实验环境模块化流水线可以直接在 staging 环境和 production 环境中使用。

- 持续交付模型，生产环境中的机器学习流水线会向使用新数据进行训练的新模型持续交付预测服务。

<p>基于上述功能描述我们其实可以基于 kubeflow 的 pipeline 和 kfserving 功能轻松实现一个简单的 MLOps 流水线发布流程。Kubeflow 是一个开源的机器学习平台，专为 Kubernetes 设计，旨在简化机器学习工作流的部署和管理。它将多种机器学习工具和框架整合到一个统一的生态系统中，提供了从数据准备到模型训练、优化和部署的全生命周期管理。</p>

- Pipelines：

- Kubeflow Pipelines 提供了一个平台，用于构建、部署和管理复杂的机器学习流程。它支持定义多步骤的工作流（pipeline），每个步骤可以是数据准备、模型训练、模型评估或部署。

- Pipelines 提高了重用性和复制性，使得团队能够共享和迭代机器学习解决方案。

- Katib：

- Katib 是一个自动化的超参数调优平台，它通过多种调优算法（如网格搜索、随机搜索和贝叶斯优化）来寻找最佳的机器学习模型参数。

- 该组件允许用户无需手动调整参数即可优化模型性能。

- KFServing：

- KFServing 简化了在 Kubernetes 上部署和服务化机器学习模型的过程。它支持多框架模型服务，如 TensorFlow、PyTorch、ONNX 和 XGBoost。

- KFServing 提供了标准化的服务接口，使得模型可以轻松地进行扩展、升级和回滚。

- Notebooks：

- Kubeflow 提供 Jupyter Notebook 的集成环境，允许用户在云端创建、编辑和运行 notebook。这为数据科学家提供了一个熟悉且方便的开发环境。

- Notebooks 支持连接到 Kubeflow Pipelines 和 Katib，使得实验的创建和管理变得更加直观。

<p>Kubeflow 的设计理念是提供一个全面、易用、可扩展的机器学习平台，利用 Kubernetes 的核心优势，如自动化部署、扩展和管理容器化应用程序。对于机器学习项目来说，Kubeflow 不仅提高了开发和部署的效率，还确保了解决方案的可移植性和可维护性。对于希望在 Kubernetes 上运行机器学习工作负载的团队而言，Kubeflow 提供了强大的工具和资源，使得机器学习的创新和实施更加便捷和高效。</p>

<p>Kubeflow的工作全都可以在jupyter中完成，如可以在jupyter中创建pipline，创建kalib等。这些通过调用api的方式都可以直接创建生成对应的workflow。让机器学习工程师在使用的过程中方便的管理自己的模型并且可以便利的进行参数调优以及通过搭建构建pipline的方式让其完成一系列流水线的操作，如数据清洗，批量操作。</p>
